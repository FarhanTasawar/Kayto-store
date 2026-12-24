import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard, LogOut, Package, MessageCircle } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import * as api from '../services/api'

export default function Navbar() {
  const [query, setQuery] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { itemCount, setIsCartOpen } = useCart()
  const { user, logout, isAdmin, isVendor } = useAuth()
  const navigate = useNavigate()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!user) {
      setUnreadCount(0)
      return
    }
    const loadUnread = () => {
      api
        .getMessageThreads()
        .then((res) => setUnreadCount(res.data.reduce((sum, t) => sum + (t.unread || 0), 0)))
        .catch(() => {})
    }
    loadUnread()
    const interval = setInterval(loadUnread, 20000)
    return () => clearInterval(interval)
  }, [user])

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(query ? `/catalog?search=${encodeURIComponent(query)}` : '/catalog')
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 bg-ink text-cream">
      <div className="container-kayto flex items-center justify-between h-16 gap-4">
        <div className="flex items-center gap-3">
          <button className="md:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="font-display text-2xl font-semibold tracking-tight">
            Kay<span className="text-gold">to</span>
          </Link>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search for products, brands and more..."
            className="w-full bg-white/10 focus:bg-white/15 rounded-full pl-5 pr-11 py-2.5 text-sm placeholder:text-cream/40 outline-none transition-colors"
          />
          <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-white/10">
            <Search size={17} />
          </button>
        </form>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="relative">
            <button
              onClick={() => setProfileOpen((v) => !v)}
              className="p-2 rounded-full hover:bg-white/10 flex items-center gap-2"
            >
              <User size={20} strokeWidth={1.75} />
              <span className="hidden lg:inline text-sm">{user ? user.name.split(' ')[0] : 'Account'}</span>
            </button>
            {profileOpen && (
              <div
                className="absolute right-0 mt-2 w-52 bg-white text-ink rounded-xl shadow-cardHover py-2 overflow-hidden"
                onMouseLeave={() => setProfileOpen(false)}
              >
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-line">
                      <p className="text-sm font-semibold truncate">{user.name}</p>
                      <p className="text-xs text-ink/50 truncate">{user.email}</p>
                    </div>
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream"
                        onClick={() => setProfileOpen(false)}
                      >
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    ) : isVendor ? (
                      <Link
                        to="/vendor"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Package size={16} /> Seller Dashboard
                      </Link>
                    ) : (
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream"
                        onClick={() => setProfileOpen(false)}
                      >
                        <Package size={16} /> My Orders
                      </Link>
                    )}
                    <Link
                      to="/messages"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream"
                      onClick={() => setProfileOpen(false)}
                    >
                      <MessageCircle size={16} /> Messages
                      {unreadCount > 0 && (
                        <span className="ml-auto bg-gold text-ink text-[10px] font-bold rounded-full px-2 py-0.5">{unreadCount}</span>
                      )}
                    </Link>
                    <button
                      onClick={() => {
                        logout()
                        setProfileOpen(false)
                        navigate('/')
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-cream text-left"
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setProfileOpen(false)}>
                      Sign In
                    </Link>
                    <Link to="/signup" className="block px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setProfileOpen(false)}>
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {user && (
            <button
              onClick={() => navigate('/messages')}
              className="relative p-2 rounded-full hover:bg-white/10"
              aria-label="Messages"
            >
              <MessageCircle size={20} strokeWidth={1.75} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-gold text-ink text-[10px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          <button onClick={() => setIsCartOpen(true)} className="relative p-2 rounded-full hover:bg-white/10" aria-label="Cart">
            <ShoppingBag size={20} strokeWidth={1.75} />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-gold text-ink text-[10px] font-bold w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <form onSubmit={handleSearch} className="md:hidden px-4 pb-3 relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search Kayto..."
            className="w-full bg-white/10 rounded-full pl-4 pr-10 py-2.5 text-sm placeholder:text-cream/40 outline-none"
          />
          <button type="submit" className="absolute right-6 top-1/2 -translate-y-1/2 p-1.5">
            <Search size={16} />
          </button>
        </form>
      )}

      <div className="hidden md:block border-t border-white/10">
        <div className="container-kayto flex items-center gap-7 h-11 text-[13px] font-medium overflow-x-auto">
          {[
            ['All Categories', '/catalog'],
              ['Electronics', '/catalog?category=electronics'],
            ["Women's Accessories", '/catalog?category=women-accessories'],
            ["Men's Accessories", '/catalog?category=men-accessories'],
            ['Jewelry', '/catalog?category=jewelry'],
            ['Shoes', '/catalog?category=shoes'],
            ['Beauty', '/catalog?category=beauty'],
            ['Kids', '/catalog?category=kids'],
          ].map(([label, href]) => (
            <Link key={label} to={href} className="whitespace-nowrap text-cream/70 hover:text-gold transition-colors">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  )
}
