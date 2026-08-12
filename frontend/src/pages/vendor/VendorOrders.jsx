import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, MessageCircle, CheckCircle2 } from 'lucide-react'
import * as api from '../../services/api'
import { formatPKR } from '../../utils/format.js'
import VendorNav from '../../components/VendorNav.jsx'

const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-700',
  Shipped: 'bg-blue-100 text-blue-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}

export default function VendorOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  const load = () => {
    setLoading(true)
    api.getMyVendorOrders()
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDeliver = async (orderId) => {
    setBusyId(orderId)
    try {
      await api.markVendorOrderDelivered(orderId)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'Delivered' } : o)))
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update order')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="container-kayto py-10">
      <VendorNav />
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold">Incoming Orders</h1>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-line rounded-2xl">
          <Package size={36} className="mx-auto mb-3 text-ink/30" />
          <p className="text-ink/50">No orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-line">
                <div>
                  <p className="font-mono font-semibold">Order #{order.id}</p>
                  <p className="text-xs text-ink/50">{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${STATUS_STYLES[order.status] || 'bg-line'}`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-3 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    {item.image && <img src={item.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />}
                    <div className="flex-1">
                      <p className="font-medium">{item.title}</p>
                      <p className="text-ink/50">Qty: {item.quantity} × {formatPKR(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs text-ink/60 border-t border-line pt-4 mb-4">
                <p><span className="font-semibold">Ship to:</span> {order.shipping_address}</p>
                <p><span className="font-semibold">Phone:</span> {order.phone}</p>
              </div>

              <div className="flex flex-wrap gap-3 justify-between items-center pt-2">
                <p className="font-mono font-semibold text-gold-dark">Your subtotal: {formatPKR(order.my_subtotal)}</p>
                <div className="flex gap-3">
                  <Link
                    to={`/messages?vendor_id=${order.items?.[0]?.vendor_id || ''}&customer_id=${order.user_id || ''}&order_id=${order.id}&name=Buyer`}
                    className="btn-outline flex items-center gap-2 text-sm"
                  >
                    <MessageCircle size={15} /> Message Buyer
                  </Link>
                  {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <button
                      onClick={() => handleDeliver(order.id)}
                      disabled={busyId === order.id}
                      className="btn-gold flex items-center gap-2 text-sm disabled:opacity-60"
                    >
                      <CheckCircle2 size={15} /> {busyId === order.id ? 'Updating...' : 'Mark Delivered'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
