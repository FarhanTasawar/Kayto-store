from flask import Blueprint, request, jsonify, g

from app import models
from app.auth_utils import hash_password, verify_password, create_access_token, login_required
import re
from app.config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, VERIFICATION_CODE_EXP_MIN
import smtplib
import random
from email.message import EmailMessage
from datetime import datetime, timedelta

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _send_verification(user):
    code = f"{random.randint(0,9999):04d}"
    user.verification_code = code
    user.verification_expires = datetime.utcnow() + timedelta(minutes=VERIFICATION_CODE_EXP_MIN)
    user.save()

    result = {"sent": False, "code": code}
    if SMTP_USER and SMTP_PASS:
        try:
            msg = EmailMessage()
            msg['Subject'] = f"Your Kayto verification code"
            msg['From'] = SMTP_USER
            msg['To'] = user.email
            msg.set_content(f"Your verification code is: {code}\nIt expires in {VERIFICATION_CODE_EXP_MIN} minutes.")
            with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
                s.starttls()
                s.login(SMTP_USER, SMTP_PASS)
                s.send_message(msg)
            result["sent"] = True
            result.pop("code", None)
        except Exception:
            pass
    return result


@bp.post("/signup")
def signup():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = data.get("role") if data.get("role") in ("customer", "admin", "vendor") else "customer"

    if not name or not email or len(password) < 6:
        return jsonify({"detail": "Name, valid email, and a password (6+ chars) are required"}), 400

    if models.User.objects(email=email).first():
        return jsonify({"detail": "Email already registered"}), 400

    # Admin accounts never go through the email OTP flow -- an admin who is
    # already authenticated (or who just signed up as admin) should never be
    # blocked behind the 4-digit verification prompt.
    is_admin_role = role == "admin"

    user = models.User(
        name=name,
        email=email,
        hashed_password=hash_password(password),
        role=role,
        is_verified=is_admin_role,
    )
    user.save()

    # If vendor signup, create a Vendor profile (slug from name)
    if role == "vendor":
        slug = re.sub(r"[^a-z0-9]+", "-", name.strip().lower())
        # ensure uniqueness
        existing = models.Vendor.objects(slug=slug).first()
        i = 1
        base = slug
        while existing:
            slug = f"{base}-{i}"
            existing = models.Vendor.objects(slug=slug).first()
            i += 1
        vendor = models.Vendor(name=name, slug=slug, email=email)
        vendor.save()

    if not is_admin_role:
        _send_verification(user)

    token = create_access_token(str(user.id))
    return jsonify({"access_token": token, "token_type": "bearer", "user": user.to_dict()})


@bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = models.User.objects(email=email).first()
    if not user or not verify_password(password, user.hashed_password):
        return jsonify({"detail": "Invalid email or password"}), 401

    # Bug fix: admins must never be blocked by the OTP/email-verification
    # gate. If an admin account somehow still has is_verified=False (e.g. an
    # older seed), heal it here instead of rejecting the login.
    if user.role == "admin" and not user.is_verified:
        user.is_verified = True
        user.save()

    if not user.is_verified:
        return jsonify({"detail": "Email not verified. Please verify your account.", "needs_verification": True}), 403

    token = create_access_token(str(user.id))
    return jsonify({"access_token": token, "token_type": "bearer", "user": user.to_dict()})


@bp.get("/me")
@login_required
def me():
    return jsonify(g.current_user.to_dict())



@bp.post('/send-verification')
def send_verification():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    if not email:
        return jsonify({'detail': 'email required'}), 400

    user = models.User.objects(email=email).first()
    if not user:
        return jsonify({'detail': 'User not found'}), 404

    result = _send_verification(user)
    if result.get('sent'):
        return jsonify({'detail': 'Verification code sent (check email)'})
    return jsonify({'detail': 'Verification code stored', 'code': result.get('code')})


@bp.post('/verify-code')
def verify_code():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    code = (data.get('code') or '').strip()
    if not email or not code:
        return jsonify({'detail': 'email and code are required'}), 400

    user = models.User.objects(email=email).first()
    if not user:
        return jsonify({'detail': 'User not found'}), 404

    if not user.verification_code or not user.verification_expires:
        return jsonify({'detail': 'No verification pending'}), 400

    if datetime.utcnow() > user.verification_expires:
        return jsonify({'detail': 'Verification code expired'}), 400

    if user.verification_code != code:
        return jsonify({'detail': 'Invalid code'}), 400

    user.is_verified = True
    user.verification_code = None
    user.verification_expires = None
    user.save()
    return jsonify({'detail': 'Email verified', 'user': user.to_dict()})
