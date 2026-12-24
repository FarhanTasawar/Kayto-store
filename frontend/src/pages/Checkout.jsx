import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api'
import { formatPKR } from '../utils/format.js'

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const easypaisaNumber = import.meta.env.VITE_EASYPAISA_NUMBER || ''
  const easypaisaTitle = import.meta.env.VITE_EASYPAISA_ACCOUNT_TITLE || 'Kayto'
  const [form, setForm] = useState({ address: '', phone: '', payment: 'cod', easypaisaPhone: '', easypaisaReference: '' })
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  const deliveryFeeTotal = items.reduce((sum, item) => sum + (item.delivery_fee || 0) * item.quantity, 0)
  const shipping = subtotal >= 5000 ? 0 : deliveryFeeTotal > 0 ? deliveryFeeTotal : subtotal > 0 ? 250 : 0
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setError('')
    setPlacing(true)
    try {
      const res = await api.createOrder({
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        shipping_address: form.address,
        phone: form.phone,
        payment_method: form.payment,
        payment_phone: form.payment === 'easypaisa' ? form.easypaisaPhone : undefined,
        payment_reference: form.payment === 'easypaisa' ? form.easypaisaReference : undefined,
      })
      setPlacedOrder(res.data)
      clearCart()
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not place order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  if (placedOrder) {
    const sellers = []
    const seen = new Set()
    for (const item of placedOrder.items || []) {
      if (item.vendor_id && !seen.has(item.vendor_id)) {
        seen.add(item.vendor_id)
        sellers.push({ vendor_id: item.vendor_id, vendor_name: item.vendor_name })
      }
    }

    return (
      <div className="container-kayto py-24 max-w-lg text-center">
        <CheckCircle2 size={56} className="text-emerald-500 mx-auto mb-5" />
        <h1 className="font-display text-3xl font-semibold mb-3">Order Placed!</h1>
        <p className="text-ink/60 mb-1">
          Order <span className="font-mono font-semibold text-ink">#{placedOrder.id}</span> has been confirmed.
        </p>
        <p className="text-ink/60 mb-8">Total: <span className="font-mono font-semibold">{formatPKR(placedOrder.total)}</span></p>
        <div className="flex gap-3 justify-center flex-wrap mb-4">
          <Link to="/profile" className="btn-gold">View My Orders</Link>
          <Link to="/catalog" className="btn-outline">Continue Shopping</Link>
        </div>
        {sellers.length > 0 && (
          <div className="flex gap-3 justify-center flex-wrap">
            {sellers.map((s) => (
              <Link
                key={s.vendor_id}
                to={`/messages?vendor_id=${s.vendor_id}&order_id=${placedOrder.id}&name=${encodeURIComponent(s.vendor_name || 'Seller')}`}
                className="btn-outline flex items-center gap-2 text-sm"
              >
                <MessageCircle size={15} /> Message {s.vendor_name || 'Seller'}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container-kayto py-24 text-center">
        <p className="font-display text-xl mb-4">Your bag is empty</p>
        <Link to="/catalog" className="btn-gold">Browse Products</Link>
      </div>
    )
  }

  return (
    <div className="container-kayto py-10">
      <p className="eyebrow mb-2">Checkout</p>
      <h1 className="font-display text-3xl font-semibold mb-8">Complete Your Order</h1>

      <div className="grid lg:grid-cols-3 gap-10">
        <form onSubmit={handlePlaceOrder} className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-card p-6">
            <h3 className="font-display text-lg font-semibold mb-4">Shipping Details</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Full Name</label>
                <input readOnly value={user?.name || ''} className="w-full border border-line rounded-xl px-4 py-3 bg-cream/60 text-ink/70" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Delivery Address</label>
                <textarea
                  required
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                  className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold resize-none"
                  placeholder="House #, Street, Area, City"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Phone Number</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full border border-line rounded-xl px-4 py-3 outline-none focus:border-gold"
                  placeholder="03XX-XXXXXXX"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-card p-6">
            <h3 className="font-display text-lg font-semibold mb-4">Payment Method</h3>
            <div className="space-y-2.5">
              {[
                ['cod', 'Cash on Delivery'],
                ['easypaisa', 'EasyPaisa'],
              ].map(([value, label]) => (
                <label key={value} className="flex items-center gap-3 border border-line rounded-xl px-4 py-3 cursor-pointer has-[:checked]:border-gold has-[:checked]:bg-gold/5">
                  <input
                    type="radio"
                    name="payment"
                    checked={form.payment === value}
                    onChange={() => setForm((f) => ({ ...f, payment: value }))}
                    className="accent-gold"
                  />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
              {form.payment === 'easypaisa' && (
                <div className="mt-3 rounded-xl border border-gold/30 bg-gold/5 p-4 space-y-3">
                  <p className="text-sm font-semibold">Send <span className="font-mono">{formatPKR(total)}</span> via EasyPaisa</p>
                  {easypaisaNumber ? (
                    <p className="text-sm text-ink/70">Account title: <strong>{easypaisaTitle}</strong><br />Account number: <span className="font-mono font-semibold text-ink">{easypaisaNumber}</span></p>
                  ) : (
                    <p className="text-sm text-red-600">EasyPaisa account number is not configured yet.</p>
                  )}
                  <input
                    required
                    inputMode="tel"
                    value={form.easypaisaPhone}
                    onChange={(e) => setForm((f) => ({ ...f, easypaisaPhone: e.target.value }))}
                    className="w-full border border-line rounded-xl px-4 py-3 bg-white outline-none focus:border-gold"
                    placeholder="Your EasyPaisa number"
                  />
                  <input
                    required
                    value={form.easypaisaReference}
                    onChange={(e) => setForm((f) => ({ ...f, easypaisaReference: e.target.value }))}
                    className="w-full border border-line rounded-xl px-4 py-3 bg-white outline-none focus:border-gold"
                    placeholder="EasyPaisa transaction / reference ID"
                  />
                </div>
              )}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={placing} className="btn-gold w-full disabled:opacity-60">
            {placing ? 'Placing Order...' : `Place Order — ${formatPKR(total)}`}
          </button>
        </form>

        <div className="bg-white rounded-2xl shadow-card p-6 h-fit">
          <h3 className="font-display text-lg font-semibold mb-4">Order Summary</h3>
          <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 text-sm">
                <img src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="line-clamp-1 font-medium">{item.title}</p>
                  <p className="text-ink/50">Qty: {item.quantity}</p>
                </div>
                <span className="font-mono">{formatPKR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-line pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span className="font-mono">{formatPKR(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">Shipping</span><span className="font-mono">{shipping === 0 ? 'Free' : formatPKR(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">Tax (5%)</span><span className="font-mono">{formatPKR(tax)}</span></div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-line"><span>Total</span><span className="font-mono">{formatPKR(total)}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}
