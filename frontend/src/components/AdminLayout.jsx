import { NavLink, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ClipboardList, LogOut, Store, MessageCircle, Tags } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/messages', label: 'Messages', icon: MessageCircle },
]

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-cream flex">
      <aside className="w-64 bg-ink text-cream flex-shrink-0 hidden md:flex flex-col fixed h-screen">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <Link to="/" className="font-display text-xl font-semibold">
            Kay<span className="text-gold">to</span> <span className="text-xs text-cream/40 font-body">Admin</span>
          </Link>
        </div>
        <nav className="flex-1 py-6 px-3 space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-gold text-ink' : 'text-cream/70 hover:bg-white/10'
                }`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-cream/70 hover:bg-white/10">
            <Store size={17} /> View Store
          </Link>
          <button
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-cream/70 hover:bg-white/10"
          >
            <LogOut size={17} /> Logout
          </button>
          <div className="px-4 py-2 text-xs text-cream/40 truncate">{user?.email}</div>
        </div>
      </aside>

      <main className="flex-1 md:ml-64 p-5 sm:p-8">{children}</main>
    </div>
  )
}
