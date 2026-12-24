from flask import Blueprint, request, jsonify, g

from app import models
from app.auth_utils import hash_password, verify_password, create_access_token, login_required
import re
from app.config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, VERIFICATION_CODE_EXP_MIN, ENVIRONMENT
import smtplib
import random
from email.message import EmailMessage
from datetime import datetime, timedelta


def _valid_email(email):
    return re.fullmatch(r"[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+", email) is not None


def _valid_password(password):
    return (
        len(password) >= 8
        and re.search(r"[a-z]", password)
        and re.search(r"[A-Z]", password)
        and re.search(r"\d", password)
    )

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _send_verification(user):
    code = f"{random.randint(0,9999):04d}"
    user.verification_code = code
    user.verification_expires = datetime.utcnow() + timedelta(minutes=VERIFICATION_CODE_EXP_MIN)
    user.save()

    result = {"sent": False}
    if ENVIRONMENT != "production":
        result["code"] = code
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
    role = data.get("role") if data.get("role") in ("customer", "vendor") else "customer"
    confirm_password = data.get("confirm_password")

    if len(name) < 2:
        return jsonify({"detail": "Please enter your full name"}), 400
    if not _valid_email(email):
        return jsonify({"detail": "Please enter a valid email address"}), 400
    if not _valid_password(password):
        return jsonify({"detail": "Password must be 8+ characters with uppercase, lowercase, and a number"}), 400
    if confirm_password is not None and password != confirm_password:
        return jsonify({"detail": "Passwords do not match"}), 400

    if models.User.objects(email=email).first():
        return jsonify({"detail": "Email already registered"}), 400

    # Admin accounts never go through the email OTP flow -- an admin who is
    # already authenticated (or who just signed up as admin) should never be
    # blocked behind the 4-digit verification prompt.
    user = models.User(
        name=name,
        email=email,
        hashed_password=hash_password(password),
        role=role,
        is_verified=False,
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

    if role != "admin":
        _send_verification(user)

    token = create_access_token(str(user.id))
    return jsonify({"access_token": token, "token_type": "bearer", "user": user.to_dict()})


@bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = models.User.objects(email=email).first()
    if not user:
        return jsonify({"detail": "Invalid email or password"}), 401

    now = datetime.utcnow()
    if getattr(user, "locked_until", None) and user.locked_until > now:
        remaining = int((user.locked_until - now).total_seconds() // 60) + 1
        return jsonify({"detail": f"Too many failed attempts. Try again in {remaining} minutes."}), 429

    if not verify_password(password, user.hashed_password):
        user.login_attempts = (getattr(user, "login_attempts", 0) or 0) + 1
        if user.login_attempts >= 5:
            user.locked_until = now + timedelta(minutes=15)
            user.login_attempts = 0
        user.save()
        return jsonify({"detail": "Invalid email or password"}), 401

    user.login_attempts = 0
    user.locked_until = None
    user.save()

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


@bp.post('/forgot-password')
def forgot_password():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    user = models.User.objects(email=email).first()

    # Do not reveal whether an account exists.
    if user:
        code = f"{random.randint(0, 9999):04d}"
        user.reset_code = code
        user.reset_expires = datetime.utcnow() + timedelta(minutes=VERIFICATION_CODE_EXP_MIN)
        user.save()
        if SMTP_USER and SMTP_PASS:
            try:
                msg = EmailMessage()
                msg['Subject'] = "Reset your Kayto password"
                msg['From'] = SMTP_USER
                msg['To'] = user.email
                msg.set_content(f"Your Kayto password reset code is: {code}\nIt expires in {VERIFICATION_CODE_EXP_MIN} minutes.")
                with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
                    s.starttls()
                    s.login(SMTP_USER, SMTP_PASS)
                    s.send_message(msg)
            except Exception:
                pass
    return jsonify({'detail': 'If this email is registered, a reset code has been sent.'})


@bp.post('/reset-password')
def reset_password():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    code = (data.get('code') or '').strip()
    password = data.get('password') or ''
    confirm_password = data.get('confirm_password')

    user = models.User.objects(email=email).first()
    if not user or not user.reset_code or not user.reset_expires:
        return jsonify({'detail': 'Invalid or expired reset code'}), 400
    if datetime.utcnow() > user.reset_expires:
        return jsonify({'detail': 'Invalid or expired reset code'}), 400
    if user.reset_code != code:
        return jsonify({'detail': 'Invalid or expired reset code'}), 400
    if not _valid_password(password):
        return jsonify({'detail': 'Password must be 8+ characters with uppercase, lowercase, and a number'}), 400
    if confirm_password is not None and password != confirm_password:
        return jsonify({'detail': 'Passwords do not match'}), 400

    user.hashed_password = hash_password(password)
    user.reset_code = None
    user.reset_expires = None
    user.login_attempts = 0
    user.locked_until = None
    user.save()
    return jsonify({'detail': 'Password updated successfully'})
