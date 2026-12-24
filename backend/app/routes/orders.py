from flask import Blueprint, request, jsonify, g

from app import models
from app.auth_utils import login_required, admin_required
from app.auth_utils import vendor_required
from app.config import COMMISSION_RATE, DEFAULT_SHIPPING_RATE, FREE_SHIPPING_THRESHOLD, EASYPAISA_ACCOUNT_NUMBER
from datetime import datetime

bp = Blueprint("orders", __name__, url_prefix="/api/orders")

VALID_STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"]
TAX_RATE = 0.05


@bp.post("")
@login_required
def create_order():
    data = request.get_json(silent=True) or {}
    items = data.get("items") or []
    shipping_address = data.get("shipping_address")
    phone = data.get("phone")
    payment_method = data.get("payment_method", "cod")

    if not items or not shipping_address or not phone:
        return jsonify({"detail": "items, shipping_address and phone are required"}), 400
    if payment_method not in ("cod", "easypaisa"):
        return jsonify({"detail": "Invalid payment method"}), 400
    payment_reference = (data.get("payment_reference") or "").strip()
    payment_phone = (data.get("payment_phone") or "").strip()
    if payment_method == "easypaisa":
        if not payment_reference or not payment_phone:
            return jsonify({"detail": "EasyPaisa sender number and transaction ID are required"}), 400
        if not EASYPAISA_ACCOUNT_NUMBER:
            return jsonify({"detail": "EasyPaisa payments are not configured yet"}), 400

    subtotal = 0.0
    order_items = []

    for item in items:
        try:
            product = models.Product.objects(id=item.get("product_id")).first()
        except:
            product = None
        
        if not product:
            return jsonify({"detail": f"Product {item.get('product_id')} not found"}), 404
        
        quantity = int(item.get("quantity", 1))
        if product.stock < quantity:
            return jsonify({"detail": f"Insufficient stock for {product.title}"}), 400

        image = product.images[0] if product.images else None
        subtotal += product.price * quantity
        order_items.append({
            "product_id": str(product.id),
            "title": product.title,
            "image": image,
            "price": product.price,
            "quantity": quantity,
            "vendor_id": str(product.vendor_id) if product.vendor_id else None,
            "vendor_name": product.vendor_name,
            "delivery_fee": float(product.delivery_fee or 0.0),
        })
        # Update product stock
        product.stock -= quantity
        product.save()

    delivery_fee_total = sum(item.get("delivery_fee", 0) * item.get("quantity", 1) for item in order_items)
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        shipping = 0.0
    elif delivery_fee_total > 0:
        shipping = round(delivery_fee_total, 2)
    else:
        shipping = DEFAULT_SHIPPING_RATE
    tax = round(subtotal * TAX_RATE, 2)
    commission = round(subtotal * COMMISSION_RATE, 2)
    total = round(subtotal + shipping + tax, 2)
    vendor_earning = round(subtotal - commission, 2)

    order = models.Order(
        user_id=g.current_user.id,
        user_email=g.current_user.email,
        status="Pending",
        subtotal=subtotal,
        shipping=shipping,
        tax=tax,
        total=total,
        admin_commission=commission,
        vendor_earning=vendor_earning,
        delivery_fee_total=delivery_fee_total,
        shipping_address=shipping_address,
        phone=phone,
        payment_method=payment_method,
        payment_status="submitted" if payment_method == "easypaisa" else "pending",
        payment_reference=payment_reference or None,
        payment_phone=payment_phone or None,
        items=order_items,
    )
    order.save()
    return jsonify(order.to_dict())




@bp.put("/<order_id>/tracking")
@login_required
def add_tracking(order_id):
    data = request.get_json(silent=True) or {}
    message = data.get("message")
    vendor_id = data.get("vendor_id")
    if not message:
        return jsonify({"detail": "message is required"}), 400

    try:
        order = models.Order.objects(id=order_id).first()
    except:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404

    # only allow the vendor owning any item or admin to add tracking for that vendor
    caller = g.current_user
    if caller.role != "admin":
        if not vendor_id:
            return jsonify({"detail": "vendor_id required for non-admins"}), 400
        # ensure caller is that vendor
        vendor = models.Vendor.objects(email=caller.email).first()
        if not vendor or str(vendor.id) != str(vendor_id):
            return jsonify({"detail": "Not authorized for this vendor"}), 403

    event = {"timestamp": datetime.utcnow().isoformat(), "vendor_id": vendor_id, "message": message}
    order.tracking = (order.tracking or []) + [event]
    order.save()
    return jsonify(order.to_dict())


@bp.get("/<order_id>/sellers")
@login_required
def order_sellers(order_id):
    try:
        order = models.Order.objects(id=order_id).first()
    except:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404

    sellers = {}
    for it in order.items:
        vid = it.get("vendor_id")
        if not vid:
            try:
                product = models.Product.objects(id=it.get("product_id")).first()
            except Exception:
                product = None
            vid = str(product.vendor_id) if product and product.vendor_id else None
        if vid and vid not in sellers:
            v = models.Vendor.objects(id=vid).first()
            if v:
                sellers[vid] = {"id": str(v.id), "name": v.name, "email": v.email}

    return jsonify(list(sellers.values()))


@bp.get("/my")
@login_required
def my_orders():
    orders = (
        models.Order.objects(user_id=g.current_user.id)
        .order_by("-created_at")
        .all()
    )
    return jsonify([o.to_dict() for o in orders])


@bp.get("")
@admin_required
def all_orders():
    orders = models.Order.objects().order_by("-created_at").all()
    return jsonify([o.to_dict() for o in orders])


@bp.put("/<order_id>/status")
@admin_required
def update_order_status(order_id):
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    if status not in VALID_STATUSES:
        return jsonify({"detail": "Invalid status"}), 400

    try:
        order = models.Order.objects(id=order_id).first()
    except:
        order = None
    
    if not order:
        return jsonify({"detail": "Order not found"}), 404
    
    order.status = status
    order.save()
    return jsonify(order.to_dict())


@bp.put("/<order_id>/payment-status")
@admin_required
def update_payment_status(order_id):
    data = request.get_json(silent=True) or {}
    payment_status = data.get("payment_status")
    if payment_status not in ("submitted", "paid", "failed", "pending"):
        return jsonify({"detail": "Invalid payment status"}), 400
    try:
        order = models.Order.objects(id=order_id).first()
    except Exception:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404
    order.payment_status = payment_status
    order.save()
    return jsonify(order.to_dict())


@bp.put("/<order_id>/confirm-received")
@login_required
def confirm_order_received(order_id):
    try:
        order = models.Order.objects(id=order_id).first()
    except Exception:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404
    if str(order.user_id) != str(g.current_user.id):
        return jsonify({"detail": "Not authorized to confirm this order"}), 403
    if order.status != "Delivered":
        return jsonify({"detail": "The order must be delivered before you confirm it"}), 400

    order.customer_confirmed = True
    order.customer_confirmed_at = datetime.utcnow()
    order.save()
    return jsonify(order.to_dict())


@bp.post("/<order_id>/reviews")
@login_required
def add_order_reviews(order_id):
    try:
        order = models.Order.objects(id=order_id).first()
    except Exception:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404
    if str(order.user_id) != str(g.current_user.id):
        return jsonify({"detail": "Not authorized to review this order"}), 403
    if not order.customer_confirmed:
        return jsonify({"detail": "Confirm that you received the order before reviewing"}), 400

    data = request.get_json(silent=True) or {}
    reviews = data.get("reviews")
    if not isinstance(reviews, list) or not reviews:
        return jsonify({"detail": "At least one product review is required"}), 400

    allowed_product_ids = {it.get("product_id") for it in (order.items or [])}
    for review_data in reviews:
        product_id = str(review_data.get("product_id") or "")
        if product_id not in allowed_product_ids:
            return jsonify({"detail": "Review a product that belongs to this order"}), 400
        try:
            rating = int(review_data.get("rating"))
        except (TypeError, ValueError):
            return jsonify({"detail": "Rating must be between 1 and 5"}), 400
        if not 1 <= rating <= 5:
            return jsonify({"detail": "Rating must be between 1 and 5"}), 400

        try:
            product = models.Product.objects(id=product_id).first()
        except Exception:
            product = None
        if not product:
            continue

        existing = models.Review.objects(order_id=order.id, product_id=product.id, user_id=g.current_user.id).first()
        if existing:
            existing.rating = rating
            existing.comment = (review_data.get("comment") or "").strip() or None
            existing.save()
        else:
            models.Review(
                order_id=order.id,
                product_id=product.id,
                user_id=g.current_user.id,
                rating=rating,
                comment=(review_data.get("comment") or "").strip() or None,
            ).save()

        product_reviews = models.Review.objects(product_id=product.id)
        ratings = [r.rating for r in product_reviews]
        product.reviews_count = len(ratings)
        product.rating = round(sum(ratings) / len(ratings), 1) if ratings else 0
        product.save()

    return jsonify(order.to_dict()), 201
