import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import * as api from '../services/api'
import { useAuth } from '../context/AuthContext.jsx'
import { formatPKR } from '../utils/format.js'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Shipped: 'bg-blue-100 text-blue-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}

export default function Profile() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [reviewOpen, setReviewOpen] = useState(null)
  const [reviewDraft, setReviewDraft] = useState({})

  useEffect(() => {
    api
      .getMyOrders()
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false))
  }, [])

  const confirmReceived = async (orderId) => {
    setBusyId(orderId)
    try {
      const res = await api.confirmOrderReceived(orderId)
      setOrders((prev) => prev.map((order) => (order.id === orderId ? res.data : order)))
      setReviewOpen(orderId)
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not confirm delivery')
    } finally {
      setBusyId(null)
    }
  }

  const submitReviews = async (order) => {
    const reviews = order.items.map((item) => ({
      product_id: item.product_id,
      rating: Number(reviewDraft[`${order.id}-${item.product_id}`]?.rating || 5),
      comment: reviewDraft[`${order.id}-${item.product_id}`]?.comment || '',
    }))
    setBusyId(order.id)
    try {
      await api.submitOrderReviews(order.id, reviews)
      setReviewOpen(null)
      alert('Thank you! Your review has been submitted.')
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not submit review')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="container-kayto py-10">
      <p className="eyebrow mb-2">My Account</p>
      <h1 className="font-display text-3xl font-semibold mb-1">{user?.name}</h1>
      <p className="text-ink/50 text-sm mb-10">{user?.email}</p>

      <h2 className="font-display text-xl font-semibold mb-5">Order History</h2>

      {loading ? (
        <p className="text-ink/50">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-line rounded-2xl">
          <Package size={36} className="mx-auto mb-3 text-ink/30" />
          <p className="text-ink/50 mb-4">You haven't placed any orders yet.</p>
          <Link to="/catalog" className="btn-gold">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-line">
                <div>
                  <p className="font-mono font-semibold">Order #{order.id}</p>
                  <p className="text-xs text-ink/50">{new Date(order.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_STYLES[order.status] || 'bg-line'}`}>
                  {order.status}
                </span>
              </div>
              <div className="space-y-3 mb-4">
                {order.items.map((item, index) => (
                  <div key={item.product_id || `${order.id}-${index}`} className="flex gap-3 text-sm">
                    <img src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-ink/50">Qty: {item.quantity} × {formatPKR(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm pt-3 border-t border-line">
                <span className="text-ink/60">Total</span>
                <span className="font-mono font-semibold">{formatPKR(order.total)}</span>
              </div>
              <div className="mt-3 text-xs text-ink/60">
                Payment: <strong className="text-ink">{order.payment_method?.toUpperCase()}</strong>
                {order.payment_method === 'easypaisa' && (
                  <> · Status: <strong className="text-amber-700">{order.payment_status || 'submitted'}</strong></>
                )}
              </div>
              <div className="mt-3 flex gap-3">
                <button onClick={async () => {
                  // show tracking
                  if (!order.tracking || order.tracking.length === 0) {
                    alert('No tracking events yet')
                    return
                  }
                  alert(order.tracking.map(t=>`${new Date(t.timestamp).toLocaleString()}: ${t.message}`).join('\n'))
                }} className="btn-outline">View Tracking</button>

                <button onClick={async () => {
                  try {
                    const res = await api.getOrderSellers(order.id)
                    if (!res.data || res.data.length === 0) return alert('No sellers found')
                    const emails = res.data.map((s) => s.email).filter(Boolean)
                    if (emails.length === 0) return alert('Seller email not available')
                    const subject = encodeURIComponent(`Question about order ${order.id}`)
                    window.location.href = `mailto:${emails.join(',')}?subject=${subject}`
                  } catch (err) {
                    alert('Failed to fetch sellers')
                  }
                }} className="btn-outline">Contact Sellers</button>
                {order.status === 'Delivered' && !order.customer_confirmed && (
                  <button
                    onClick={() => confirmReceived(order.id)}
                    disabled={busyId === order.id}
                    className="btn-gold"
                  >
                    {busyId === order.id ? 'Confirming...' : 'Confirm Received'}
                  </button>
                )}
                {order.customer_confirmed && (
                  <button
                    onClick={() => setReviewOpen(reviewOpen === order.id ? null : order.id)}
                    className="btn-outline"
                  >
                    {reviewOpen === order.id ? 'Close Review' : 'Review Products'}
                  </button>
                )}
              </div>
              {reviewOpen === order.id && (
                <div className="mt-4 border-t border-line pt-4 space-y-4">
                  {order.items.map((item) => {
                    const key = `${order.id}-${item.product_id}`
                    const draft = reviewDraft[key] || { rating: 5, comment: '' }
                    return (
                      <div key={item.product_id} className="rounded-xl bg-cream/60 p-4">
                        <p className="font-medium mb-2">{item.title}</p>
                        <div className="flex gap-2 mb-3">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() => setReviewDraft((prev) => ({ ...prev, [key]: { ...draft, rating } }))}
                              className={`text-xl ${rating <= draft.rating ? 'text-gold-dark' : 'text-ink/20'}`}
                              aria-label={`${rating} stars`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={draft.comment}
                          onChange={(e) => setReviewDraft((prev) => ({ ...prev, [key]: { ...draft, comment: e.target.value } }))}
                          className="w-full border border-line rounded-xl px-3 py-2 text-sm bg-white"
                          placeholder="Write a review (optional)"
                        />
                      </div>
                    )
                  })}
                  <button
                    onClick={() => submitReviews(order)}
                    disabled={busyId === order.id}
                    className="btn-gold"
                  >
                    {busyId === order.id ? 'Submitting...' : 'Submit Reviews'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
