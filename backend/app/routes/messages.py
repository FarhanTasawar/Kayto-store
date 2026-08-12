from flask import Blueprint, request, jsonify, g
from bson import ObjectId

from app import models
from app.auth_utils import login_required

bp = Blueprint("messages", __name__, url_prefix="/api/messages")


def _vendor_user(vendor):
    """Find the User account that owns this Vendor profile (matched by email,
    same convention already used across the vendor routes)."""
    if not vendor:
        return None
    return models.User.objects(email=vendor.email).first()


@bp.post("")
@login_required
def send_message():
    data = request.get_json(silent=True) or {}
    body = (data.get("body") or "").strip()
    vendor_id = data.get("vendor_id")
    order_id = data.get("order_id")
    product_id = data.get("product_id")

    if not body:
        return jsonify({"detail": "Message body is required"}), 400
    if not vendor_id:
        return jsonify({"detail": "vendor_id is required"}), 400

    try:
        vendor = models.Vendor.objects(id=vendor_id).first()
    except Exception:
        vendor = None
    if not vendor:
        return jsonify({"detail": "Vendor not found"}), 404

    vendor_user = _vendor_user(vendor)
    caller = g.current_user

    # Figure out which side of the conversation the caller is on so we can
    # store a stable (vendor_id, customer_id) thread key either way.
    if caller.role in ("vendor", "admin") and vendor_user and str(caller.id) == str(vendor_user.id):
        # Seller replying -- the customer must be identified explicitly.
        customer_id = data.get("customer_id")
        if not customer_id:
            return jsonify({"detail": "customer_id is required when messaging as the seller"}), 400
        try:
            receiver = models.User.objects(id=ObjectId(customer_id)).first()
        except Exception:
            receiver = None
        if not receiver:
            return jsonify({"detail": "Customer not found"}), 404
        sender_role = "vendor" if caller.role == "vendor" else "admin"
    else:
        # Buyer (or admin) messaging a seller.
        if not vendor_user:
            return jsonify({"detail": "This seller has no messaging account yet"}), 404
        receiver = vendor_user
        customer_id = str(caller.id)
        sender_role = "customer" if caller.role == "customer" else caller.role

    message = models.Message(
        sender_id=caller.id,
        sender_role=sender_role,
        receiver_id=receiver.id,
        vendor_id=vendor.id,
        customer_id=ObjectId(customer_id),
        order_id=ObjectId(order_id) if order_id else None,
        product_id=ObjectId(product_id) if product_id else None,
        body=body,
    )
    message.save()
    return jsonify(message.to_dict()), 201


@bp.get("/thread")
@login_required
def get_thread():
    """Full message history for one buyer<->seller conversation. Either side
    can view it: the buyer (customer_id == caller) or the seller (vendor
    account == caller)."""
    vendor_id = request.args.get("vendor_id")
    customer_id = request.args.get("customer_id")
    order_id = request.args.get("order_id")

    if not vendor_id:
        return jsonify({"detail": "vendor_id is required"}), 400

    caller = g.current_user
    try:
        vendor = models.Vendor.objects(id=vendor_id).first()
    except Exception:
        vendor = None
    if not vendor:
        return jsonify({"detail": "Vendor not found"}), 404
    vendor_user = _vendor_user(vendor)

    is_this_vendor = vendor_user and str(caller.id) == str(vendor_user.id)
    if is_this_vendor:
        if not customer_id:
            return jsonify({"detail": "customer_id is required"}), 400
        resolved_customer_id = customer_id
    else:
        resolved_customer_id = str(caller.id)
        # A customer may only read their own thread with this vendor.
        if customer_id and customer_id != resolved_customer_id and caller.role != "admin":
            return jsonify({"detail": "Not authorized"}), 403

    query = {"vendor_id": vendor.id, "customer_id": ObjectId(resolved_customer_id)}
    if order_id:
        query["order_id"] = ObjectId(order_id)

    msgs = models.Message.objects(**query).order_by("created_at")
    # mark messages addressed to the caller as read
    models.Message.objects(**query, receiver_id=caller.id, read=False).update(set__read=True)
    return jsonify([m.to_dict() for m in msgs])


@bp.get("/threads")
@login_required
def list_threads():
    """List conversation threads for the current user -- works whether they
    are a buyer (grouped by vendor) or a seller (grouped by customer)."""
    caller = g.current_user
    vendor = models.Vendor.objects(email=caller.email).first() if caller.role in ("vendor", "admin") else None

    if vendor:
        msgs = models.Message.objects(vendor_id=vendor.id).order_by("-created_at")
        group_key = "customer_id"
    else:
        msgs = models.Message.objects(customer_id=caller.id).order_by("-created_at")
        group_key = "vendor_id"

    threads = {}
    for m in msgs:
        key = str(getattr(m, group_key))
        if key not in threads:
            other_name = None
            if group_key == "customer_id":
                other = models.User.objects(id=m.customer_id).first()
                other_name = other.name if other else "Customer"
            else:
                other = models.Vendor.objects(id=m.vendor_id).first()
                other_name = other.name if other else "Seller"
            threads[key] = {
                "vendor_id": str(m.vendor_id),
                "customer_id": str(m.customer_id),
                "other_party_name": other_name,
                "last_message": m.body,
                "last_message_at": m.created_at.isoformat() if m.created_at else None,
                "unread": 0,
            }
        if not m.read and str(m.receiver_id) == str(caller.id):
            threads[key]["unread"] += 1

    return jsonify(list(threads.values()))
