import os

# --- App Config ---
SECRET_KEY = os.environ.get("KAYTO_SECRET_KEY", "kayto-super-secret-dev-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

# --- Database ---
# MongoDB Atlas for cloud-based database
DATABASE_URL = os.environ.get("DATABASE_URL", "mongodb+srv://farhan:farhan@cluster0.njit2ob.mongodb.net/kayto?retryWrites=true&w=majority")
DB_NAME = "kayto"

# --- Store Contact Info ---
STORE_PHONE = "0316-9502205"
STORE_EMAIL = "faani948@gmail.com"
STORE_NAME = "Kayto"

# --- Email / Verification ---
SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", 587))
SMTP_USER = os.environ.get("SMTP_USER")
SMTP_PASS = os.environ.get("SMTP_PASS")
VERIFICATION_CODE_EXP_MIN = int(os.environ.get("VERIFICATION_CODE_EXP_MIN", 10))

# --- Order / Marketplace ---
# Platform commission charged to the seller on each completed sale.
# "Up to 5%" per business rules -> default + hard cap both at 5%.
MAX_COMMISSION_RATE = 0.05
COMMISSION_RATE = min(float(os.environ.get("COMMISSION_RATE", 0.05)), MAX_COMMISSION_RATE)
FREE_SHIPPING_THRESHOLD = float(os.environ.get("FREE_SHIPPING_THRESHOLD", 5000.0))
DEFAULT_SHIPPING_RATE = float(os.environ.get("DEFAULT_SHIPPING_RATE", 250.0))

# An order is considered "delayed" for the admin dashboard if it has been
# sitting in Pending/Shipped for longer than this many hours.
DELAYED_ORDER_HOURS = float(os.environ.get("DELAYED_ORDER_HOURS", 48))
