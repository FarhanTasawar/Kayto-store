from flask import Blueprint, jsonify
from datetime import datetime

from app import models

bp = Blueprint("promotions", __name__, url_prefix="/api/promotions")


def _expire_due_promotions_global():
    """Same lazy-expiry sweep as vendors.py, but for all vendors -- run
    from the public feed so shoppers never see a stale sale price."""
    now = datetime.utcnow()
    for promo in models.Promotion.objects(active=True, end_date__lte=now):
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
        promo.active = False
        promo.save()


def _activate_due_promotions_global():
    """Apply promotions whose start date has arrived."""
    now = datetime.utcnow()
    for promo in models.Promotion.objects(active=True, start_date__lte=now, end_date__gte=now):
        if promo.original_prices:
            continue
        original_prices = {}
        for pid in (promo.product_ids or []):
            try:
                product = models.Product.objects(id=pid).first()
            except Exception:
                product = None
            if not product:
                continue
            original_prices[str(product.id)] = product.price
            product.old_price = product.price
            product.price = round(product.price * (1 - promo.discount_percent / 100), 2)
            product.save()
        promo.original_prices = original_prices
        promo.save()


@bp.get("/active")
def list_active_promotions():
    """Public feed of currently-running promotions, used by the storefront
    to show sale badges / discounted prices on affected products."""
    _expire_due_promotions_global()
    _activate_due_promotions_global()
    now = datetime.utcnow()
    promos = models.Promotion.objects(active=True, start_date__lte=now, end_date__gte=now)
    return jsonify([p.to_dict() for p in promos])
