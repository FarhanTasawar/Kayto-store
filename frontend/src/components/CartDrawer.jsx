import { AnimatePresence, motion } from 'framer-motion'
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatPKR } from '../utils/format.js'

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, subtotal } = useCart()

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-ink/50 z-50"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeInOut' }}
            className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-cream z-50 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-line">
              <h2 className="font-display text-lg font-semibold">Your Bag ({items.length})</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-line/50 rounded-full">
                <X size={20} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-ink/50 px-6 text-center">
                <ShoppingBag size={40} strokeWidth={1.25} />
                <p>Your bag is empty.</p>
                <button onClick={() => setIsCartOpen(false)} className="btn-outline mt-2">
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <img src={item.image} alt={item.title} className="w-20 h-20 rounded-xl object-cover bg-white flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2">{item.title}</p>
                        <p className="font-mono text-sm text-gold-dark mt-1">{formatPKR(item.price)}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center border border-line rounded-full">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1.5 hover:bg-line/50 rounded-full"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="text-xs w-6 text-center font-mono">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1.5 hover:bg-line/50 rounded-full"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-ink/40 hover:text-red-500">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-line px-6 py-5 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink/60">Subtotal</span>
                    <span className="font-mono font-semibold">{formatPKR(subtotal)}</span>
                  </div>
                  <p className="text-xs text-ink/40">Shipping and taxes calculated at checkout.</p>
                  <Link to="/checkout" onClick={() => setIsCartOpen(false)} className="btn-gold w-full">
                    Checkout
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
