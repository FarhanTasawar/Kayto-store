import mongoengine as me
from datetime import datetime


class User(me.Document):
    name = me.StringField(required=True)
    email = me.EmailField(unique=True, required=True)
    hashed_password = me.StringField(required=True)
    role = me.StringField(default="customer")  # customer | admin | vendor
    is_verified = me.BooleanField(default=False)
    verification_code = me.StringField(null=True)
    verification_expires = me.DateTimeField(null=True)
    reset_code = me.StringField(null=True)
    reset_expires = me.DateTimeField(null=True)
    login_attempts = me.IntField(default=0)
    locked_until = me.DateTimeField(null=True)
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'users',
        'indexes': ['email'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "is_verified": bool(self.is_verified)
        }


class Category(me.Document):
    name = me.StringField(unique=True, required=True)
    slug = me.StringField(unique=True, required=True)
    image = me.StringField(null=True)

    meta = {
        'collection': 'categories',
        'indexes': ['slug'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "slug": self.slug,
            "image": self.image
        }


class Vendor(me.Document):
    name = me.StringField(required=True)
    slug = me.StringField(unique=True, required=True)
    email = me.EmailField(unique=True, required=True)
    image = me.StringField(null=True)
    verified = me.BooleanField(default=False)
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'vendors',
        'indexes': ['slug', 'email'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "name": self.name,
            "slug": self.slug,
            "email": self.email,
            "image": self.image,
            "verified": self.verified,
        }


class Product(me.Document):
    title = me.StringField(required=True)
    description = me.StringField(null=True)
    price = me.FloatField(required=True)
    old_price = me.FloatField(null=True)
    stock = me.IntField(default=0)
    rating = me.FloatField(default=4.5)
    reviews_count = me.IntField(default=0)
    category_id = me.ObjectIdField(null=True)
    category_name = me.StringField(null=True)
    vendor_id = me.ObjectIdField(null=True)
    vendor_name = me.StringField(null=True)
    images = me.ListField(me.StringField(), default=[])
    specs = me.DictField(default={})
    delivery_fee = me.FloatField(default=0)
    is_featured = me.BooleanField(default=False)
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'products',
        'indexes': ['category_id', 'vendor_id', 'title'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "title": self.title,
            "description": self.description,
            "price": self.price,
            "old_price": self.old_price,
            "stock": self.stock,
            "rating": self.rating,
            "reviews_count": self.reviews_count,
            "category_id": str(self.category_id) if self.category_id else None,
            "category_name": self.category_name,
            "vendor_id": str(self.vendor_id) if self.vendor_id else None,
            "vendor_name": self.vendor_name,
            "images": self.images or [],
            "specs": self.specs or {},
            "delivery_fee": self.delivery_fee,
            "is_featured": self.is_featured,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Order(me.Document):
    user_id = me.ObjectIdField(required=True)
    user_email = me.StringField(null=True)
    status = me.StringField(default="Pending")  # Pending, Shipped, Delivered, Cancelled
    tracking = me.ListField(me.DictField(), default=[])
    subtotal = me.FloatField(required=True)
    shipping = me.FloatField(default=0)
    tax = me.FloatField(default=0)
    total = me.FloatField(required=True)
    admin_commission = me.FloatField(default=0)
    vendor_earning = me.FloatField(default=0)
    delivery_fee_total = me.FloatField(default=0)
    shipping_address = me.StringField(null=True)
    phone = me.StringField(null=True)
    payment_method = me.StringField(default="cod")
    payment_status = me.StringField(default="pending")  # pending, submitted, paid, failed
    payment_reference = me.StringField(null=True)
    payment_phone = me.StringField(null=True)
    customer_confirmed = me.BooleanField(default=False)
    customer_confirmed_at = me.DateTimeField(null=True)
    # List of {product_id, title, image, price, quantity, vendor_id, vendor_name}
    items = me.ListField(me.DictField())
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'orders',
        'indexes': ['user_id', 'created_at'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "user_id": str(self.user_id) if self.user_id else None,
            "user_email": self.user_email,
            "status": self.status,
            "tracking": self.tracking or [],
            "subtotal": self.subtotal,
            "shipping": self.shipping,
            "tax": self.tax,
            "total": self.total,
            "admin_commission": self.admin_commission,
            "vendor_earning": self.vendor_earning,
            "delivery_fee_total": self.delivery_fee_total,
            "shipping_address": self.shipping_address,
            "phone": self.phone,
            "payment_method": self.payment_method,
            "payment_status": self.payment_status,
            "payment_reference": self.payment_reference,
            "payment_phone": self.payment_phone,
            "customer_confirmed": bool(self.customer_confirmed),
            "customer_confirmed_at": self.customer_confirmed_at.isoformat() if self.customer_confirmed_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "items": self.items or [],
        }


class Review(me.Document):
    order_id = me.ObjectIdField(required=True)
    product_id = me.ObjectIdField(required=True)
    user_id = me.ObjectIdField(required=True)
    rating = me.IntField(min_value=1, max_value=5, required=True)
    comment = me.StringField(null=True)
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'reviews',
        'indexes': ['order_id', 'product_id', 'user_id'],
        'strict': False
    }


class Message(me.Document):
    """Direct buyer <-> seller chat message, optionally tied to an order/product."""
    sender_id = me.ObjectIdField(required=True)
    sender_role = me.StringField(required=True)  # customer | vendor | admin
    receiver_id = me.ObjectIdField(required=True)
    vendor_id = me.ObjectIdField(null=True)       # vendor this thread belongs to
    customer_id = me.ObjectIdField(null=True)     # customer this thread belongs to
    order_id = me.ObjectIdField(null=True)
    product_id = me.ObjectIdField(null=True)
    body = me.StringField(required=True)
    read = me.BooleanField(default=False)
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'messages',
        'indexes': ['vendor_id', 'customer_id', 'order_id', 'product_id', 'created_at'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "sender_id": str(self.sender_id),
            "sender_role": self.sender_role,
            "receiver_id": str(self.receiver_id),
            "vendor_id": str(self.vendor_id) if self.vendor_id else None,
            "customer_id": str(self.customer_id) if self.customer_id else None,
            "order_id": str(self.order_id) if self.order_id else None,
            "product_id": str(self.product_id) if self.product_id else None,
            "body": self.body,
            "read": self.read,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Promotion(me.Document):
    """Seller-created sale/promotion applied to a set of their own products."""
    vendor_id = me.ObjectIdField(required=True)
    title = me.StringField(required=True)
    discount_percent = me.FloatField(required=True)  # 1-90
    product_ids = me.ListField(me.ObjectIdField(), default=[])
    start_date = me.DateTimeField(required=True)
    end_date = me.DateTimeField(required=True)
    active = me.BooleanField(default=True)
    # product_id(str) -> price before the discount was applied, so we can
    # restore it exactly when the promotion ends or is removed.
    original_prices = me.DictField(default={})
    created_at = me.DateTimeField(default=datetime.utcnow)

    meta = {
        'collection': 'promotions',
        'indexes': ['vendor_id', 'end_date'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "vendor_id": str(self.vendor_id),
            "title": self.title,
            "discount_percent": self.discount_percent,
            "product_ids": [str(p) for p in (self.product_ids or [])],
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "end_date": self.end_date.isoformat() if self.end_date else None,
            "active": self.active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class OrderItem(me.Document):
    """Kept for backward compatibility, but data is embedded in Order.items"""
    order_id = me.ObjectIdField(required=True)
    product_id = me.ObjectIdField(required=True)
    title = me.StringField(required=True)
    image = me.StringField(null=True)
    price = me.FloatField(required=True)
    quantity = me.IntField(required=True)

    meta = {
        'collection': 'order_items',
        'indexes': ['order_id'],
        'strict': False
    }

    def to_dict(self):
        return {
            "id": str(self.id),
            "product_id": str(self.product_id),
            "title": self.title,
            "image": self.image,
            "price": self.price,
            "quantity": self.quantity,
        }
