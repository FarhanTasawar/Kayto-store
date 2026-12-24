import os
from flask import Flask, jsonify
from flask_cors import CORS

from app.database import init_db_session
from app.routes.auth import bp as auth_bp
from app.routes.products import bp as products_bp
from app.routes.categories import bp as categories_bp
from app.routes.orders import bp as orders_bp
from app.routes.admin import bp as admin_bp
from app.routes.vendors import bp as vendors_bp
from app.routes.messages import bp as messages_bp
from app.routes.promotions import bp as promotions_bp
from app.routes.utils import bp as utils_bp
from app.seed import run_seed
from app.config import STORE_NAME, STORE_PHONE, STORE_EMAIL


def create_app():
    app = Flask(__name__)
    allowed_origins = os.environ.get("CORS_ORIGINS", "*")
    CORS(app, resources={r"/api/*": {"origins": [origin.strip() for origin in allowed_origins.split(",")]}})

    init_db_session(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(products_bp)
    app.register_blueprint(categories_bp)
    app.register_blueprint(vendors_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(messages_bp)
    app.register_blueprint(promotions_bp)
    app.register_blueprint(utils_bp)

    # Create tables + seed data on first boot.
    with app.app_context():
        run_seed()

    @app.get("/api")
    @app.get("/")
    def root():
        return jsonify({
            "message": f"Welcome to {STORE_NAME} API",
            "status": "running",
            "contact": {"phone": STORE_PHONE, "email": STORE_EMAIL},
        })

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"})

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"detail": "Not found"}), 404

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, port=8000)
