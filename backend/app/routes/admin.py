from flask import Blueprint, jsonify
from datetime import datetime, timedelta

from app import models
from app.auth_utils import admin_required
from app.config import COMMISSION_RATE, DELAYED_ORDER_HOURS

bp = Blueprint("admin", __name__, url_prefix="/api/admin")

UNDELIVERED_STATUSES = ["Pending", "Shipped"]


@bp.get("/dashboard")
@admin_required
def dashboard_stats():
    total_revenue = sum(o.total for o in models.Order.objects(status__ne="Cancelled"))
    total_commission = sum(o.admin_commission or 0 for o in models.Order.objects(status__ne="Cancelled"))
    total_orders = models.Order.objects.count()
    total_products = models.Product.objects.count()
    total_users = models.User.objects(role="customer").count()
    recent_orders = models.Order.objects().order_by("-created_at").limit(5)

    return jsonify({
        "total_revenue": total_revenue or 0.0,
        "total_commission_earned": round(total_commission or 0.0, 2),
        "commission_rate": COMMISSION_RATE,
        "total_orders": total_orders or 0,
        "total_products": total_products or 0,
        "total_users": total_users or 0,
        "recent_orders": [o.to_dict() for o in recent_orders],
    })


@bp.get("/delayed-orders")
@admin_required
def delayed_orders():
    """Orders still sitting Pending/Shipped past the delay threshold, along
    with each seller's contact info so admin can follow up directly."""
    cutoff = datetime.utcnow() - timedelta(hours=DELAYED_ORDER_HOURS)
    orders = (
        models.Order.objects(status__in=UNDELIVERED_STATUSES, created_at__lte=cutoff)
        .order_by("created_at")
    )

    result = []
    for o in orders:
        seller_ids = {it.get("vendor_id") for it in (o.items or []) if it.get("vendor_id")}
        sellers = []
        for vid in seller_ids:
            v = models.Vendor.objects(id=vid).first()
            if v:
                sellers.append({"id": str(v.id), "name": v.name, "email": v.email})
        d = o.to_dict()
        d["sellers"] = sellers
        d["hours_pending"] = round((datetime.utcnow() - o.created_at).total_seconds() / 3600, 1)
        result.append(d)

    return jsonify(result)
