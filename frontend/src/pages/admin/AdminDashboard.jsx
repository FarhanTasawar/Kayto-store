import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Package, ShoppingCart, Users, Percent, AlertTriangle, MessageCircle } from 'lucide-react'
import * as api from '../../services/api.js'
import AdminLayout from '../../components/AdminLayout.jsx'
import { formatPKR } from '../../utils/format.js'
import { useAuth } from '../../context/AuthContext.jsx'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [delayed, setDelayed] = useState([])
  const [delayedLoading, setDelayedLoading] = useState(true)

  useEffect(() => {
    api
      .getDashboardStats()
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    api
      .getDelayedOrders()
      .then((res) => setDelayed(res.data))
      .catch(() => setDelayed([]))
      .finally(() => setDelayedLoading(false))
  }, [])

  if (loading) {
    return (
      <AdminLayout>
        <div className="text-center py-12 text-ink/50">Loading dashboard...</div>
      </AdminLayout>
    )
  }

  if (!stats) {
    return (
      <AdminLayout>
        <div className="text-center py-12 text-ink/50">Failed to load stats</div>
      </AdminLayout>
    )
  }

  const metrics = [
    { icon: TrendingUp, label: 'Total Revenue', value: formatPKR(stats.total_revenue), color: 'text-emerald-600' },
    { icon: ShoppingCart, label: 'Total Orders', value: stats.total_orders, color: 'text-blue-600' },
    { icon: Package, label: 'Total Products', value: stats.total_products, color: 'text-purple-600' },
    { icon: Users, label: 'Active Customers', value: stats.total_users, color: 'text-amber-600' },
    {
      icon: Percent,
      label: `Commission Earned (${Math.round((stats.commission_rate || 0) * 100)}%)`,
      value: formatPKR(stats.total_commission_earned),
      color: 'text-gold-dark',
    },
  ]

  return (
    <AdminLayout>
      <div>
        <p className="eyebrow mb-2 text-gold">Management</p>
        <h1 className="font-display text-3xl font-semibold text-ink mb-8">Dashboard</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 mb-10">
          {metrics.map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="bg-white rounded-2xl p-6 border border-line">
              <div className={`w-10 h-10 rounded-full ${color} bg-opacity-10 flex items-center justify-center mb-4`}>
                <Icon size={20} className={color} />
              </div>
              <p className="text-sm text-ink/60 mb-1">{label}</p>
              <p className="font-display text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="px-6 py-5 border-b border-line">
            <h2 className="font-display font-semibold">Recent Orders</h2>
          </div>
          {stats.recent_orders.length === 0 ? (
            <div className="px-6 py-12 text-center text-ink/50">No orders yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-cream">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Order</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Customer</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Items</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Total</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} className="hover:bg-cream/30">
                      <td className="px-6 py-4 font-mono font-semibold">#{order.id}</td>
                      <td className="px-6 py-4 text-ink/70">Customer</td>
                      <td className="px-6 py-4 text-ink/70">{order.items.length} items</td>
                      <td className="px-6 py-4 font-mono font-semibold">{formatPKR(order.total)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-700'
                              : order.status === 'Cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-line overflow-hidden mt-8">
          <div className="px-6 py-5 border-b border-line flex items-center gap-2.5">
            <AlertTriangle size={18} className="text-amber-600" />
            <h2 className="font-display font-semibold">Delayed / Undelivered Orders</h2>
          </div>
          {delayedLoading ? (
            <div className="px-6 py-12 text-center text-ink/50">Checking for delayed orders...</div>
          ) : delayed.length === 0 ? (
            <div className="px-6 py-12 text-center text-ink/50">No delayed orders right now — everything is on track.</div>
          ) : (
            <div className="divide-y divide-line">
              {delayed.map((order) => (
                <div key={order.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono font-semibold text-sm">
                      #{order.id} <span className="text-amber-700 font-sans font-medium">— pending {order.hours_pending}h</span>
                    </p>
                    <p className="text-xs text-ink/50">
                      {order.items.length} item(s) · {formatPKR(order.total)} · Status: {order.status}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.sellers.length === 0 ? (
                      <span className="text-xs text-ink/40">No seller on file</span>
                    ) : (
                      order.sellers.map((s) => (
                        <Link
                          key={s.id}
                          to={`/messages?vendor_id=${s.id}&customer_id=${user?.id || ''}&order_id=${order.id}&name=${encodeURIComponent(s.name)}`}
                          className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1.5"
                        >
                          <MessageCircle size={13} /> Contact {s.name}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
