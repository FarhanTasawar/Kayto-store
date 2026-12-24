from flask import Blueprint, request, jsonify, g
from datetime import datetime
from app import models
from app.auth_utils import vendor_required

bp = Blueprint("vendors", __name__, url_prefix="/api/vendors")


def _current_vendor():
    user = g.current_user
    return models.Vendor.objects(email=user.email).first()


@bp.get("")
def list_vendors():
    vendors = models.Vendor.objects.all()
    return jsonify([v.to_dict() for v in vendors])


@bp.get("/<vendor_id>")
def get_vendor(vendor_id):
    v = models.Vendor.objects(id=vendor_id).first()
    if not v:
        return jsonify({"detail": "Vendor not found"}), 404
    return jsonify(v.to_dict())


@bp.get("/<vendor_id>/products")
def vendor_products(vendor_id):
    prods = models.Product.objects(vendor_id=vendor_id)
    return jsonify([p.to_dict() for p in prods])


@bp.get("/me/products")
@vendor_required
def my_products():
    user = g.current_user
    vendor = models.Vendor.objects(email=user.email).first()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404
    prods = models.Product.objects(vendor_id=vendor.id)
    return jsonify([p.to_dict() for p in prods])


@bp.post("/me/products")
@vendor_required
def create_product_for_vendor():
    user = g.current_user
    vendor = models.Vendor.objects(email=user.email).first()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    data = request.get_json(silent=True) or {}

    # Category must resolve to one of the system-defined categories -- the
    # seller dashboard only offers a dropdown, never free text, and the
    # backend enforces that here too (defense in depth).
    category = None
    category_id = data.get("category_id")
    category_slug = data.get("category_slug") or data.get("category")
    if category_id:
        try:
            category = models.Category.objects(id=category_id).first()
        except Exception:
            category = None
    if not category and category_slug:
        category = models.Category.objects(slug=category_slug).first()

    if not category:
        return jsonify({"detail": "A valid category must be selected"}), 400

    product = models.Product(
        title=data.get("title"),
        description=data.get("description"),
        price=float(data.get("price", 0)),
        old_price=float(data.get("old_price", 0)) if data.get("old_price") else None,
        stock=int(data.get("stock", 0)),
        category_id=category.id,
        category_name=category.name,
        vendor_id=vendor.id,
        vendor_name=vendor.name,
        images=data.get("images") or [],
        specs=data.get("specs") or {},
        delivery_fee=float(data.get("delivery_fee", 0)) if data.get("delivery_fee") else 0.0,
        is_featured=data.get("is_featured", False),
    )
    product.save()
    return jsonify(product.to_dict()), 201


@bp.put('/me/products/<product_id>')
@vendor_required
def update_my_product(product_id):
    user = g.current_user
    vendor = models.Vendor.objects(email=user.email).first()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    try:
        product = models.Product.objects(id=product_id).first()
    except:
        product = None
    if not product:
        return jsonify({"detail": "Product not found"}), 404

    # ensure ownership
    if str(product.vendor_id) != str(vendor.id):
        return jsonify({"detail": "Not authorized to edit this product"}), 403

    data = request.get_json(silent=True) or {}
    for key in ("title", "description", "price", "old_price", "stock", "images", "specs", "is_featured", "delivery_fee"):
        if key in data:
            if key == "delivery_fee":
                product.delivery_fee = float(data[key] or 0)
            else:
                setattr(product, key, data[key])

    if "category_id" in data or "category_name" in data or "category" in data or "category_slug" in data:
        category_id = data.get("category_id")
        category_slug = data.get("category_slug") or data.get("category")
        category = None
        if category_id:
            try:
                category = models.Category.objects(id=category_id).first()
            except Exception:
                category = None
        if not category and category_slug:
            category = models.Category.objects(slug=category_slug).first()

        if not category:
            return jsonify({"detail": "A valid category must be selected"}), 400
        product.category_id = category.id
        product.category_name = category.name

    product.save()
    return jsonify(product.to_dict())


@bp.delete('/me/products/<product_id>')
@vendor_required
def delete_my_product(product_id):
    user = g.current_user
    vendor = models.Vendor.objects(email=user.email).first()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    try:
        product = models.Product.objects(id=product_id).first()
    except:
        product = None
    if not product:
        return jsonify({"detail": "Product not found"}), 404

    if str(product.vendor_id) != str(vendor.id):
        return jsonify({"detail": "Not authorized to delete this product"}), 403

    product.delete()
    return jsonify({"message": "Product deleted"})


# ---------------------------------------------------------------------------
# Order management & delivery tracking (Seller dashboard)
# ---------------------------------------------------------------------------

@bp.get("/me/orders")
@vendor_required
def my_orders():
    """Orders containing at least one item sold by this seller, trimmed down
    to just that seller's own line items so the dashboard only shows what's
    relevant to them."""
    vendor = _current_vendor()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    vid = str(vendor.id)
    orders = models.Order.objects().order_by("-created_at")
    result = []
    for o in orders:
        my_items = [it for it in (o.items or []) if it.get("vendor_id") == vid]
        if not my_items:
            # Backward compatibility for older orders whose item did not embed vendor_id.
            my_items = []
            for it in (o.items or []):
                try:
                    product = models.Product.objects(id=it.get("product_id")).first()
                except Exception:
                    product = None
                if product and str(product.vendor_id) == vid:
                    my_items.append({**it, "vendor_id": vid})
        if not my_items:
            continue
        d = o.to_dict()
        d["items"] = my_items
        d["my_subtotal"] = round(sum(it["price"] * it["quantity"] for it in my_items), 2)
        result.append(d)
    return jsonify(result)


@bp.put("/me/orders/<order_id>/deliver")
@vendor_required
def mark_order_delivered(order_id):
    """Let a seller mark an order as Delivered once it has shipped out --
    only allowed if the seller actually has an item in that order."""
    vendor = _current_vendor()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    try:
        order = models.Order.objects(id=order_id).first()
    except Exception:
        order = None
    if not order:
        return jsonify({"detail": "Order not found"}), 404

    vid = str(vendor.id)
    belongs_to_vendor = any(it.get("vendor_id") == vid for it in (order.items or []))
    if not belongs_to_vendor:
        for it in (order.items or []):
            try:
                product = models.Product.objects(id=it.get("product_id")).first()
            except Exception:
                product = None
            if product and str(product.vendor_id) == vid:
                belongs_to_vendor = True
                break
    if not belongs_to_vendor:
        return jsonify({"detail": "You do not have an item in this order"}), 403

    order.status = "Delivered"
    order.tracking = (order.tracking or []) + [{
        "timestamp": datetime.utcnow().isoformat(),
        "vendor_id": vid,
        "message": f"{vendor.name} marked this order as Delivered",
    }]
    order.save()
    return jsonify(order.to_dict())


# ---------------------------------------------------------------------------
# Promotions & seasonal sales
# ---------------------------------------------------------------------------

def _parse_dt(value):
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).replace(tzinfo=None)
    except Exception:
        return None


def _restore_promotion_prices(promo):
    """Put each affected product's price back to what it was before this
    promotion discounted it (only if the price wasn't changed again by
    something else in the meantime, so we never clobber an unrelated
    manual price edit)."""
    for pid_str, original_price in (promo.original_prices or {}).items():
        try:
            product = models.Product.objects(id=pid_str).first()
        except Exception:
            product = None
        if not product:
            continue
        expected_discounted = round(original_price * (1 - promo.discount_percent / 100), 2)
        if product.price == expected_discounted:
            product.price = original_price
            product.old_price = None
            product.save()


def _expire_due_promotions(vendor_id=None):
    """Lazily sweep promotions whose end_date has passed and restore
    their products' prices. Called on-demand from the read endpoints
    below since this simple deployment has no background scheduler."""
    now = datetime.utcnow()
    query = {"active": True, "end_date__lte": now}
    if vendor_id:
        query["vendor_id"] = vendor_id
    for promo in models.Promotion.objects(**query):
        _restore_promotion_prices(promo)
        promo.active = False
        promo.save()


@bp.get("/me/promotions")
@vendor_required
def list_my_promotions():
    vendor = _current_vendor()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404
    _expire_due_promotions(vendor_id=vendor.id)
    promos = models.Promotion.objects(vendor_id=vendor.id).order_by("-created_at")
    return jsonify([p.to_dict() for p in promos])


@bp.post("/me/promotions")
@vendor_required
def create_my_promotion():
    vendor = _current_vendor()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404

    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    discount_percent = data.get("discount_percent")
    product_ids = data.get("product_ids") or []
    start_date = _parse_dt(data.get("start_date")) or datetime.utcnow()
    end_date = _parse_dt(data.get("end_date"))

    if not title:
        return jsonify({"detail": "title is required"}), 400
    try:
        discount_percent = float(discount_percent)
    except (TypeError, ValueError):
        return jsonify({"detail": "discount_percent must be a number"}), 400
    if not (0 < discount_percent <= 90):
        return jsonify({"detail": "discount_percent must be between 1 and 90"}), 400
    if not product_ids:
        return jsonify({"detail": "Select at least one product for this promotion"}), 400
    if not end_date:
        return jsonify({"detail": "end_date is required"}), 400
    if end_date <= start_date:
        return jsonify({"detail": "end_date must be after start_date"}), 400

    # Verify every product actually belongs to this vendor.
    owned = list(models.Product.objects(id__in=product_ids, vendor_id=vendor.id))
    owned_ids = [str(p.id) for p in owned]
    if len(owned_ids) != len(set(product_ids)):
        return jsonify({"detail": "One or more products are not owned by you"}), 403

    promo = models.Promotion(
        vendor_id=vendor.id,
        title=title,
        discount_percent=discount_percent,
        product_ids=owned_ids,
        start_date=start_date,
        end_date=end_date,
        active=True,
    )

    # Apply the sale price immediately only when the promotion starts now.
    # Future promotions remain scheduled and do not change prices early.
    original_prices = {}
    if start_date <= datetime.utcnow():
        for product in owned:
            original_prices[str(product.id)] = product.price
            discounted = round(product.price * (1 - discount_percent / 100), 2)
            product.old_price = product.price
            product.price = discounted
            product.save()
    promo.original_prices = original_prices

    promo.save()
    return jsonify(promo.to_dict()), 201


@bp.delete("/me/promotions/<promo_id>")
@vendor_required
def delete_my_promotion(promo_id):
    vendor = _current_vendor()
    if not vendor:
        return jsonify({"detail": "Vendor profile not found for user"}), 404
    try:
        promo = models.Promotion.objects(id=promo_id).first()
    except Exception:
        promo = None
    if not promo:
        return jsonify({"detail": "Promotion not found"}), 404
    if str(promo.vendor_id) != str(vendor.id):
        return jsonify({"detail": "Not authorized to delete this promotion"}), 403

    _restore_promotion_prices(promo)
    promo.delete()
    return jsonify({"message": "Promotion deleted"})
