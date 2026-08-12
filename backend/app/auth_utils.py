from datetime import datetime, timedelta
from functools import wraps
import bcrypt
import jwt
from flask import request, jsonify, g
from bson import ObjectId

from app.config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
from app import models


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user_id: str) -> str:
    payload = {
        "sub": str(user_id),
        "exp": datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def _get_user_from_token():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
    except (jwt.PyJWTError, TypeError, ValueError):
        return None

    try:
        user = models.User.objects(id=ObjectId(user_id)).first()
    except:
        user = None
    if user and user.role == "admin" and not getattr(user, "is_verified", False):
        # Admins are exempt from the OTP/email-verification requirement.
        user.is_verified = True
        user.save()
    if user and not getattr(user, "is_verified", False):
        return None
    return user


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user_from_token()
        if user is None:
            return jsonify({"detail": "Could not validate credentials"}), 401
        g.current_user = user
        return fn(*args, **kwargs)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user_from_token()
        if user is None:
            return jsonify({"detail": "Could not validate credentials"}), 401
        if user.role != "admin":
            return jsonify({"detail": "Admin access required"}), 403
        g.current_user = user
        return fn(*args, **kwargs)
    return wrapper


def vendor_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = _get_user_from_token()
        if user is None:
            return jsonify({"detail": "Could not validate credentials"}), 401
        # allow admins as well
        if user.role not in ("vendor", "admin"):
            return jsonify({"detail": "Vendor access required"}), 403
        g.current_user = user
        return fn(*args, **kwargs)
    return wrapper
