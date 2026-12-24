from flask import Blueprint, request, jsonify
import mongoengine as me

from app import models
from app.auth_utils import admin_required
from app.routes.promotions import _expire_due_promotions_global, _activate_due_promotions_global

bp = Blueprint("products", __name__, url_prefix="/api/products")


@bp.get("")
def list_products():
    _expire_due_promotions_global()
    _activate_due_promotions_global()
    q = models.Product.objects()

    search = request.args.get("search")
    category = request.args.get("category")
    min_price = request.args.get("min_price", type=float)
    max_price = request.args.get("max_price", type=float)
    min_rating = request.args.get("min_rating", type=float)
    sort = request.args.get("sort")
    featured = request.args.get("featured")

    if search:
        q = q.filter(
            me.Q(title__icontains=search) | me.Q(description__icontains=search)
        )
    if category:
        # Allow filtering by category slug for frontend URLs like /catalog?category=jewelry
        category_obj = models.Category.objects(slug=category).first()
        if category_obj:
            q = q.filter(
                me.Q(category_id=category_obj.id) | me.Q(category_name=category_obj.name)
            )
        else:
            # Backward compatibility: support direct category name filtering too
            q = q.filter(category_name=category)
    if min_price is not None:
        q = q.filter(price__gte=min_price)
    if max_price is not None:
        q = q.filter(price__lte=max_price)
    if min_rating is not None:
        q = q.filter(rating__gte=min_rating)
    if featured is not None:
        q = q.filter(is_featured=(featured.lower() == "true"))

    if sort == "price_asc":
        q = q.order_by("+price")
    elif sort == "price_desc":
        q = q.order_by("-price")
    elif sort == "newest":
        q = q.order_by("-created_at")
    elif sort == "popular":
        q = q.order_by("-reviews_count")

    return jsonify([p.to_dict() for p in q.all()])


@bp.get("/<product_id>")
def get_product(product_id):
    _expire_due_promotions_global()
    _activate_due_promotions_global()
    try:
        product = models.Product.objects(id=product_id).first()
    except:
        product = None
    if not product:
        return jsonify({"detail": "Product not found"}), 404
    return jsonify(product.to_dict())


@bp.post("")
@admin_required
def create_product():
    data = request.get_json(silent=True) or {}

    category = None
    category_id = data.get("category_id")
    category_slug = data.get("category_slug") or data.get("category")
    category_name = data.get("category_name")
    if category_id:
        try:
            category = models.Category.objects(id=category_id).first()
        except Exception:
            category = None
    if not category and category_slug:
        category = models.Category.objects(slug=category_slug).first()
    elif not category and category_name:
        category = models.Category.objects(name=category_name).first()

    # Category must resolve to one of the system-defined categories -- the
    # admin panel only offers a dropdown, never free text, and the backend
    # enforces that here too (defense in depth, same rule as the seller side).
    if not category:
        return jsonify({"detail": "A valid category must be selected"}), 400

    # vendor lookup (admin can assign vendor by slug or email)
    vendor = None
    vendor_id = data.get("vendor_id")
    vendor_slug = data.get("vendor_slug")
    vendor_email = data.get("vendor_email")
    if vendor_id:
        try:
            vendor = models.Vendor.objects(id=vendor_id).first()
        except Exception:
            vendor = None
    elif vendor_slug:
        vendor = models.Vendor.objects(slug=vendor_slug).first()
    elif vendor_email:
        vendor = models.Vendor.objects(email=vendor_email).first()

    product = models.Product(
        title=data.get("title"),
        description=data.get("description"),
        price=float(data.get("price", 0)),
        old_price=float(data.get("old_price", 0)) if data.get("old_price") else None,
        stock=int(data.get("stock", 0)),
        category_id=category.id,
        category_name=category.name,
        vendor_id=vendor.id if vendor else None,
        vendor_name=vendor.name if vendor else None,
        images=data.get("images") or [],
        specs=data.get("specs") or {},
        delivery_fee=float(data.get("delivery_fee", 0)) if data.get("delivery_fee") else 0.0,
        is_featured=data.get("is_featured", False),
    )
    product.save()
    return jsonify(product.to_dict())


@bp.put("/<product_id>")
@admin_required
def update_product(product_id):
    try:
        product = models.Product.objects(id=product_id).first()
    except:
        product = None
    if not product:
        return jsonify({"detail": "Product not found"}), 404

    data = request.get_json(silent=True) or {}
    if "title" in data:
        product.title = data["title"]
    if "description" in data:
        product.description = data["description"]
    if "price" in data:
        product.price = float(data["price"])
    if "old_price" in data:
        product.old_price = float(data["old_price"]) if data["old_price"] else None
    if "stock" in data:
        product.stock = int(data["stock"])

    if "category_id" in data or "category_slug" in data or "category" in data or "category_name" in data:
        category_id = data.get("category_id")
        category_slug = data.get("category_slug") or data.get("category")
        category_name = data.get("category_name")
        category = None
        if category_id:
            try:
                category = models.Category.objects(id=category_id).first()
            except Exception:
                category = None
        if not category and category_slug:
            category = models.Category.objects(slug=category_slug).first()
        elif not category and category_name:
            category = models.Category.objects(name=category_name).first()

        if not category:
            return jsonify({"detail": "A valid category must be selected"}), 400
        product.category_id = category.id
        product.category_name = category.name

    if "vendor_id" in data or "vendor_slug" in data or "vendor_email" in data or "vendor_name" in data:
        vid = data.get("vendor_id")
        vslug = data.get("vendor_slug")
        vemail = data.get("vendor_email")
        vname = data.get("vendor_name")
        v = None
        if vid:
            try:
                v = models.Vendor.objects(id=vid).first()
            except Exception:
                v = None
        elif vslug:
            v = models.Vendor.objects(slug=vslug).first()
        elif vemail:
            v = models.Vendor.objects(email=vemail).first()

        if v:
            product.vendor_id = v.id
            product.vendor_name = v.name
        elif vname:
            product.vendor_name = vname

    if "delivery_fee" in data:
        product.delivery_fee = float(data["delivery_fee"] or 0)
    if "images" in data:
        product.images = data["images"]
    if "specs" in data:
        product.specs = data["specs"]
    if "is_featured" in data:
        product.is_featured = data["is_featured"]

    product.save()
    return jsonify(product.to_dict())


@bp.delete("/<product_id>")
@admin_required
def delete_product(product_id):
    try:
        product = models.Product.objects(id=product_id).first()
    except:
        product = None
    if not product:
        return jsonify({"detail": "Product not found"}), 404
    product.delete()
    return jsonify({"message": "Product deleted"})
