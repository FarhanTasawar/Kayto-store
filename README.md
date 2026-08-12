# 🛍️ Kayto — Curated E-Commerce Marketplace

A full-stack, multi-vendor e-commerce marketplace: **React (Vite) frontend** + **Flask backend** + **MongoDB (mongoengine)**. Supports three roles — **Customer**, **Seller (Vendor)**, and **Admin** — with in-app buyer↔seller chat, seller-run promotions, delivery tracking, and platform commission tracking.

**Demo Admin Account:** `admin@kayto.com` / `Admin@123`

---

## What's new in this update

### Seller side
- **Product URL → auto image preview.** Paste a product page link on the "Add Product" form and the backend fetches it server-side (avoids browser CORS) and extracts the `og:image`/`twitter:image` (or first `<img>`) plus title, so the preview image is added automatically.
- **Category dropdown only.** The free-text category field is gone. Sellers pick from the system-defined category list; the backend also rejects any request that doesn't resolve to a real category (defense in depth, not just a UI restriction).
- **Flexible image upload.** The product form now has three ways to add images: **Take Photo** (opens the device camera directly on mobile via `capture="environment"`), **Choose from Gallery** (native file picker, multi-select), and **paste a URL** (auto-fetch preview above). Images are stored as data URLs, so no separate file-storage service is required to run this locally.
- **Order management & delivery tracking.** `/vendor/orders` shows every order containing at least one of the seller's items (trimmed to just their own line items), with a **Mark Delivered** button.
- **Buyer↔seller chat.** Sellers can message a buyer directly about a specific order from `/vendor/orders`, or from their unified inbox at `/messages`.
- **Promotions & seasonal sales.** `/vendor/promotions` lets a seller launch a sale (with quick presets for "14th August Independence Day Sale", "New Year Sale", etc.), pick a discount % and which of their own products it applies to, and set a start/end date. **The discount is applied to the product's live price immediately** (shown with a strikethrough original price and a "-X%" badge everywhere the product is displayed) and is automatically restored when the promotion is deleted or its end date passes.

### Buyer side
- **Message the seller** directly from a product page (before ordering) or from the order-confirmation screen after checkout (after ordering) — both link into the same `/messages` inbox.

### Admin side
- **Delayed / undelivered orders section** on the admin dashboard, with a one-click **"Contact {seller}"** button that opens a chat thread with that seller about the specific order.
- **Admin can post products directly**, with the same category dropdown + camera/gallery/URL image uploader as the seller form. Products created this way appear correctly in both "All Products" and their specific category view — same as buyer/seller-created products.
- **5% platform commission.** Every completed order records `admin_commission` (subtotal × commission rate, capped at 5%) and `vendor_earning` (what the seller nets after commission). The admin dashboard shows total commission earned.

### Bug fixes
- **Admin OTP lockout, fixed.** Previously, every new user (including admins) was created with `is_verified = False` and had to pass a 4‑digit email OTP before they could log in at all — including the seeded admin account, which had no way to receive that OTP, so admin login was completely broken. Now:
  - Admin accounts are created already verified (both at signup and in the database seed), so they never see the OTP screen.
  - Login and every authenticated request self-heal an admin account that's somehow still unverified, instead of rejecting it.
  - Customers/sellers still go through the normal OTP verification flow — this only changes admin behavior.
- **Broken category link on the product page.** The breadcrumb on `/product/:id` linked to `/catalog?category=` (empty) instead of the product's actual category.
- **Strict category enforcement everywhere**, not just on the seller form — the admin product endpoints now reject an unresolved category the same way the seller endpoints already did, so no code path can create a product with a made-up category name.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, Axios, React Router, Framer Motion |
| Backend | Flask (Python), MongoEngine, PyJWT, bcrypt |
| Database | MongoDB (Atlas or local) |
| Auth | JWT bearer tokens + email OTP (customers/sellers only) |

---

## Project structure

```text
kayto-ecommerce/
├── frontend/
│   ├── public/images/                 # Product & banner images
│   └── src/
│       ├── components/
│       │   ├── CategorySelect.jsx     # Strict category dropdown (fetches /api/categories)
│       │   ├── ProductImageUploader.jsx  # Camera / gallery / URL-preview uploader
│       │   ├── VendorNav.jsx          # Seller dashboard tab nav (Products/Orders/Promotions/Messages)
│       │   └── ...
│       ├── context/                   # Auth & Cart contexts
│       ├── pages/
│       │   ├── Messages.jsx           # Shared buyer/seller/admin chat inbox
│       │   ├── admin/                 # Admin dashboard, products, orders
│       │   └── vendor/                # Seller dashboard, orders, promotions
│       └── services/api.js            # Axios API client (all endpoints)
│
├── backend/
│   ├── api/index.py                   # Vercel serverless entry point
│   ├── app/
│   │   ├── main.py                    # Flask app factory + blueprint registration
│   │   ├── config.py                  # Env-driven configuration (commission rate, etc.)
│   │   ├── database.py                # MongoEngine connection
│   │   ├── models.py                  # User, Category, Vendor, Product, Order, Message, Promotion
│   │   ├── auth_utils.py              # JWT, password hashing, role-guard decorators
│   │   ├── seed.py                    # First-boot seed data (admin, categories, products)
│   │   └── routes/
│   │       ├── auth.py                # signup / login / OTP verification
│   │       ├── products.py            # public catalog + admin product CRUD
│   │       ├── categories.py          # category list (+ admin create/delete)
│   │       ├── vendors.py             # seller product CRUD, orders, promotions
│   │       ├── orders.py              # checkout, tracking, admin order management
│   │       ├── admin.py               # dashboard stats, delayed orders
│   │       ├── messages.py            # buyer↔seller chat
│   │       ├── promotions.py          # public "active promotions" feed
│   │       └── utils.py               # server-side URL → image/title preview fetch
│   ├── requirements.txt
│   └── .env.example
│
└── README.md
```

---

## Getting started (VS Code / local)

### Prerequisites
- **Node.js 18+**
- **Python 3.10+**
- A **MongoDB** connection string — either a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster, or a local `mongod` instance (`mongodb://localhost:27017/kayto`)

### 1. Clone & open in VS Code

```bash
git clone <repo-url> kayto-ecommerce
cd kayto-ecommerce
code .
```

### 2. Backend setup

```bash
cd backend
python -m venv venv

# Activate the virtual environment:
source venv/bin/activate        # macOS/Linux
venv\Scripts\activate           # Windows

pip install -r requirements.txt
cp .env.example .env            # then edit .env, see below
```

Edit `backend/.env`:

```env
KAYTO_SECRET_KEY=change-this-to-a-long-random-string
DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/kayto?retryWrites=true&w=majority
# or, for a local MongoDB instance:
# DATABASE_URL=mongodb://localhost:27017/kayto

# Optional — leave unset to have OTP codes returned directly in the API
# response (fine for local dev) instead of emailed:
SMTP_USER=
SMTP_PASS=

# Optional — tune business rules (sane defaults are used if omitted):
COMMISSION_RATE=0.05            # platform commission, capped at 0.05 (5%)
FREE_SHIPPING_THRESHOLD=5000
DEFAULT_SHIPPING_RATE=250
DELAYED_ORDER_HOURS=48          # how long an order can sit Pending/Shipped before it shows as "delayed" to admin
```

Run the backend:

```bash
cd backend
source venv/bin/activate        # if not already active
python -m app.main
# API runs on http://localhost:8000
```

The database is auto-seeded on first boot with 6 categories, ~22 sample products, and the admin account (`admin@kayto.com` / `Admin@123`).

> The frontend's default local API URL is `http://localhost:5000`, not 8000 — either run the backend with `flask run -p 5000` (see below) or set `VITE_API_URL=http://localhost:8000` in `frontend/.env` to match whichever port you use.

Alternative (Flask CLI, matches the frontend's default port):

```bash
cd backend
source venv/bin/activate
export FLASK_APP=app.main:app      # Windows: set FLASK_APP=app.main:app
flask run --port 5000
```

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env if your backend isn't on http://localhost:5000
npm run dev
# Runs on http://localhost:5173
```

Open **http://localhost:5173**.

### 4. Try it out

- **Admin:** log in with `admin@kayto.com` / `Admin@123` → no OTP screen → straight into `/admin`.
- **Seller:** sign up and choose "Seller" → verify the OTP (returned in the API response if `SMTP_USER`/`SMTP_PASS` aren't set) → `/vendor` to add a product with the dropdown/camera/gallery/URL uploader, run a promotion, and manage orders.
- **Buyer:** sign up as a customer, browse `/catalog`, message a seller from a product page, place an order, then message the seller again from the order-confirmation screen or `/profile`.

---

## Authentication

Protected routes require a JWT bearer token:

```
Authorization: Bearer <jwt_token>
```

- `login_required` — any verified, logged-in user.
- `admin_required` — `role == "admin"` only.
- `vendor_required` — `role == "vendor"` **or** `"admin"` (admins can also manage products/orders/promotions on a seller's behalf).
- Admin accounts are exempt from the OTP/email-verification gate everywhere (signup, login, and every authenticated request self-heals a stale `is_verified=False` admin record instead of rejecting it).

---

## Data model (MongoDB collections)

- **users** — `name`, `email`, `hashed_password`, `role` (`customer`/`vendor`/`admin`), `is_verified`, OTP fields.
- **categories** — `name`, `slug`, `image`. The only source of truth for category dropdowns.
- **vendors** — seller storefront profile (`name`, `slug`, `email`), matched to a `users` doc by email.
- **products** — `title`, `description`, `price`, `old_price`, `stock`, `category_id`/`category_name`, `vendor_id`/`vendor_name`, `images` (list of data URLs or remote URLs), `specs`, `delivery_fee`, `is_featured`.
- **orders** — `items` (embedded per-line-item: product, qty, price, vendor), `status`, `subtotal`/`shipping`/`tax`/`total`, `admin_commission`, `vendor_earning`, `tracking` (event log).
- **messages** — one row per chat message, keyed by `(vendor_id, customer_id[, order_id])` so buyer↔seller threads stay grouped correctly regardless of which side is looking at them.
- **promotions** — seller-created sale: `discount_percent`, `product_ids`, `start_date`/`end_date`, `original_prices` (used to restore the pre-sale price on deletion/expiry).

---

## Known simplifications (by design, given project scope)

- **Images are stored as data URLs** directly on the product document rather than uploaded to a separate object-storage bucket (S3, Cloudinary, etc.). This keeps the project runnable with zero extra infrastructure; swap in real file storage by changing `ProductImageUploader.jsx` to POST to your storage provider and store the resulting URL instead of a data URL.
- **Promotions apply immediately** when created (regardless of a future `start_date`) since there's no background job scheduler in this simple deployment; they're **automatically reverted** to the original price when deleted or once `end_date` passes (checked lazily whenever the catalog, a product, or the promotions feed is requested).
- **"Mark Delivered" updates the whole order's status**, since the `Order` model has a single top-level status (matching the original schema) rather than per-vendor sub-statuses. In a single-seller order this is exactly right; in a mixed-vendor order, the first seller to deliver marks the whole order Delivered.
- **"Delayed order"** is defined as `status` still `Pending`/`Shipped` after `DELAYED_ORDER_HOURS` (default 48h) — configurable via `.env`.

---

## Deployment

### Frontend → Netlify
Build command `npm run build`, publish directory `dist`, environment variable `VITE_API_URL` = your deployed backend URL. `netlify.toml` is already included.

### Backend → Vercel
`vercel.json` is already included (routes everything to `api/index.py`). Set `KAYTO_SECRET_KEY` and `DATABASE_URL` (your MongoDB Atlas connection string) as environment variables in the Vercel project settings.

---

## Design system

| Element | Color | Tailwind |
|---|---|---|
| Background | Cream `#faf8f4` | `bg-cream` |
| Text | Ink `#13131b` | `text-ink` |
| Accent | Gold `#c9a227` | `text-gold` |

Typography: **Fraunces** (display/headings), **Inter** (body), **JetBrains Mono** (prices/order IDs).
