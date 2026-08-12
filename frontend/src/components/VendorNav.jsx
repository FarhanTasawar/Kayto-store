import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Package, ClipboardList, Sparkles, MessageCircle, LogOut, Store } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const TABS = [
  { to: '/vendor', label: 'Products', icon: Package, end: true },
  { to: '/vendor/orders', label: 'Orders', icon: ClipboardList },
  { to: '/vendor/promotions', label: 'Promotions', icon: Sparkles },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
]

export default function VendorNav() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-line">
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map(({ to, label, icon: Icon, end }) => {
          const isActive = end ? location.pathname === to : location.pathname.startsWith(to)
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive ? 'bg-ink text-cream' : 'border border-line hover:border-gold'
              }`}
            >
              <Icon size={15} /> {label}
            </Link>
          )
        })}
      </div>
      <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2 px-3 py-2 rounded-full text-sm text-ink/60 hover:bg-cream">
          <Store size={15} /> View Store
        </Link>
        <button
          onClick={() => {
            logout()
            navigate('/')
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-full text-sm text-ink/60 hover:bg-cream"
        >
          <LogOut size={15} /> Logout
        </button>
      </div>
    </div>
  )
}
