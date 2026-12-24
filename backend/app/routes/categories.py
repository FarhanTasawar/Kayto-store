from flask import Blueprint, request, jsonify

from app import models
from app.auth_utils import admin_required

bp = Blueprint("categories", __name__, url_prefix="/api/categories")


@bp.get("")
def list_categories():
    cats = models.Category.objects.all()
    return jsonify([c.to_dict() for c in cats])


@bp.post("")
@admin_required
def create_category():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    slug = (data.get("slug") or "").strip().lower()
    if not name or not slug:
        return jsonify({"detail": "name and slug are required"}), 400

    if models.Category.objects(slug=slug).first():
        return jsonify({"detail": "Category slug already exists"}), 400
    if models.Category.objects(name__iexact=name).first():
        return jsonify({"detail": "Category name already exists"}), 400

    cat = models.Category(name=name, slug=slug, image=data.get("image"))
    cat.save()
    return jsonify(cat.to_dict())


@bp.delete("/<cat_id>")
@admin_required
def delete_category(cat_id):
    cat = models.Category.objects(id=cat_id).first()
    if not cat:
        return jsonify({"detail": "Category not found"}), 404
    cat.delete()
    return jsonify({"message": "Category deleted"})
