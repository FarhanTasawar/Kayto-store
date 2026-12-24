import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import * as api from '../../services/api.js'
import AdminLayout from '../../components/AdminLayout.jsx'
import { formatPKR } from '../../utils/format.js'

const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [statusOpen, setStatusOpen] = useState(null)

  useEffect(() => {
    api
      .getAllOrders()
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false))
  }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus)
      setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)))
      setStatusOpen(null)
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message))
    }

    const handlePaymentStatusChange = async (orderId, newStatus) => {
      try {
        await api.updatePaymentStatus(orderId, newStatus)
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, payment_status: newStatus } : o)))
      } catch (err) {
        alert('Error: ' + (err.response?.data?.detail || err.message))
      }
    }
  }

  return (
    <AdminLayout>
      <div>
        <p className="eyebrow mb-2 text-gold">Fulfillment</p>
        <h1 className="font-display text-3xl font-semibold text-ink mb-8">Orders</h1>

        {loading ? (
          <div className="text-center py-12 text-ink/50">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-ink/50">No orders yet</div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className={`border-2 rounded-2xl overflow-hidden transition-all ${
                  expandedId === order.id ? 'border-gold bg-gold/5' : 'border-line'
                }`}
              >
                <button
                  onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between hover:bg-cream"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-display font-semibold">Order #{order.id}</span>
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setStatusOpen(statusOpen === order.id ? null : order.id)
                          }}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1.5 ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-700'
                              : order.status === 'Cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {order.status} <ChevronDown size={12} />
                        </button>
                        {statusOpen === order.id && (
                          <div className="absolute top-full mt-1 right-0 bg-white border border-line rounded-lg shadow-lg py-1 z-10">
                            {STATUSES.map((s) => (
                              <button
                                key={s}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleStatusChange(order.id, s)
                                }}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-cream"
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-ink/60">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-mono text-lg font-bold text-gold-dark">{formatPKR(order.total)}</p>
                    <p className="text-xs text-ink/50">{order.items.length} items</p>
                  </div>
                </button>

                {expandedId === order.id && (
                  <div className="border-t border-line px-6 py-5 bg-cream/50 space-y-4">
                    <div>
                      <h4 className="font-display font-semibold text-sm mb-3">Items</h4>
                      <div className="space-y-2">
                        {order.items.map((item, index) => (
                          <div key={item.product_id || `${order.id}-${index}`} className="flex items-start justify-between gap-3 text-sm">
                            {item.image && <img src={item.image} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium line-clamp-2">{item.title}</p>
                              <p className="text-xs text-ink/50">Qty: {item.quantity}</p>
                            </div>
                            <p className="font-mono text-sm font-semibold flex-shrink-0">{formatPKR(item.price * item.quantity)}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-line pt-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-ink/50 mb-1">Subtotal</p>
                        <p className="font-mono font-semibold">{formatPKR(order.subtotal)}</p>
                      </div>
                      <div>
                        <p className="text-ink/50 mb-1">Shipping</p>
                        <p className="font-mono font-semibold">{formatPKR(order.shipping)}</p>
                      </div>
                      <div>
                        <p className="text-ink/50 mb-1">Delivery Fee</p>
                        <p className="font-mono font-semibold">{formatPKR(order.delivery_fee_total)}</p>
                      </div>
                      <div>
                        <p className="text-ink/50 mb-1">Admin Commission</p>
                        <p className="font-mono font-semibold">{formatPKR(order.admin_commission)}</p>
                      </div>
                      <div>
                        <p className="text-ink/50 mb-1">Tax</p>
                        <p className="font-mono font-semibold">{formatPKR(order.tax)}</p>
                      </div>
                      <div>
                        <p className="text-ink/50 mb-1">Total</p>
                        <p className="font-mono font-bold text-gold-dark">{formatPKR(order.total)}</p>
                      </div>
                    </div>

                    <div className="border-t border-line pt-4 text-xs text-ink/50 space-y-1">
                      <p>
                        <span className="font-semibold">Phone:</span> {order.phone}
                      </p>
                      <p>
                        <span className="font-semibold">Address:</span> {order.shipping_address}
                      </p>
                      <p>
                        <span className="font-semibold">Payment:</span> {order.payment_method.toUpperCase()}
                      </p>
                      {order.payment_method === 'easypaisa' && (
                        <>
                          <p><span className="font-semibold">EasyPaisa number:</span> {order.payment_phone}</p>
                          <p><span className="font-semibold">Transaction ID:</span> {order.payment_reference}</p>
                          <div className="flex items-center gap-2 pt-2">
                            <span className="font-semibold">Payment status:</span>
                            {['submitted', 'paid', 'failed'].map((status) => (
                              <button
                                key={status}
                                onClick={() => handlePaymentStatusChange(order.id, status)}
                                className={`px-2 py-1 rounded-full border ${order.payment_status === status ? 'border-gold bg-gold/10' : 'border-line'}`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
