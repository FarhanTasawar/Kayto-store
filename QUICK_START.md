# ⚡ Kayto — Quick Start Guide

## 5-Minute Setup

### Step 1: Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env example, then edit .env and set DATABASE_URL to your
# MongoDB Atlas connection string (or mongodb://localhost:27017/kayto
# for a local MongoDB instance) — see README.md for the full list of
# optional settings (SMTP, commission rate, shipping, etc.)
cp .env.example .env

# Run Flask (default port 5000, matches the frontend's default API URL)
python -m flask run
# API runs on http://localhost:5000
```

### Step 2: Frontend Setup
```bash
cd frontend

# Install dependencies
npm install
cp .env.example .env   # only needed if your backend isn't on localhost:5000

# Run dev server
npm run dev
# Frontend runs on http://localhost:5173
```

### Step 3: Open in Browser
- Go to **http://localhost:5173**
- Database auto-seeds with demo data on first boot

---

## 🔐 Demo Credentials

**Admin Dashboard:**
- Email: `admin@kayto.com`
- Password: `Admin@123`
- Go to `/admin` after login — no OTP prompt, straight in.

**Create a Seller Account:**
- Click "Create Account" → choose "Seller"
- You'll be sent to `/verify` for a one-time 4-digit code (returned directly
  in the API response if `SMTP_USER`/`SMTP_PASS` aren't set in `.env`)
- After verifying, go to `/vendor` to add products, run promotions, and
  manage incoming orders

**Create Customer Account:**
- Click "Create Account" on home page
- Use any email (e.g., `customer@test.com`)
- Set password (min 6 chars)
- Select "Customer" role

---

## 📂 What's Included

### Backend (Flask + MongoDB)
✅ Complete REST API with JWT auth (admins skip the OTP gate)
✅ Product catalog with search/filter, strict category dropdown
✅ Server-side URL → product image preview fetch
✅ Shopping cart → Checkout flow, with per-vendor commission tracking
✅ Order management & delivery tracking (buyer + seller + admin views)
✅ Buyer↔seller chat (messages tied to a product/order)
✅ Seller promotions/sales that apply a real discount to product pricing
✅ Admin dashboard with stats, commission earned, delayed-order alerts
✅ Auto-seeded with ~22 products + 6 categories + admin account
✅ Vercel-ready serverless setup

### Frontend (React + Tailwind)
✅ Modern, responsive design
✅ Product discovery (search, filter, sort)
✅ Camera / gallery / URL image uploader for product photos
✅ Smooth checkout experience with a "Message Seller" option
✅ Order tracking + delivery status
✅ Seller dashboard: Products / Orders / Promotions / Messages tabs
✅ Admin CRUD dashboard + delayed-orders panel
✅ Netlify-ready build
✅ Framer Motion animations

---

## 🚀 Deployment

### Deploy Backend to Vercel
```bash
cd backend
vercel deploy
```
Set env vars in Vercel dashboard:
- `KAYTO_SECRET_KEY=random-string`
- `DATABASE_URL=<your MongoDB Atlas connection string>`

### Deploy Frontend to Netlify
```bash
cd frontend
npm run build
# Drag `dist/` folder into Netlify
```
Set environment variable:
- `VITE_API_URL=https://your-vercel-backend.vercel.app`

---

## 📧 Contact
- Phone: 0316-9502205
- Email: faani948@gmail.com

---

**Ready to sell? Let's go! 🚀**
