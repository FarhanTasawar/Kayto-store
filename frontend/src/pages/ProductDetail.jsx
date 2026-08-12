import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Zap, ShieldCheck, Truck, MessageCircle } from 'lucide-react'
import * as api from '../services/api'
import StarRating from '../components/StarRating.jsx'
import { formatPKR, discountPercent } from '../utils/format.js'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const { addToCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    setActiveImage(0)
    setQty(1)
    api
      .getProduct(id)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return <div className="container-kayto py-24 text-center text-ink/50">Loading product...</div>
  }
  if (!product) {
    return <div className="container-kayto py-24 text-center text-ink/50">Product not found.</div>
  }

  const discount = discountPercent(product.price, product.old_price)

  const handleBuyNow = () => {
    addToCart(product, qty)
    navigate('/checkout')
  }

  const handleMessageSeller = () => {
    if (!user) {
      navigate('/login', { state: { from: `/product/${id}` } })
      return
    }
    if (!product.vendor_id) return
    const params = new URLSearchParams({
      vendor_id: product.vendor_id,
      product_id: product.id,
      name: product.vendor_name || 'Seller',
    })
    navigate(`/messages?${params.toString()}`)
  }

  return (
    <div className="container-kayto py-10">
      <div className="text-xs text-ink/40 mb-6 flex items-center gap-1.5">
        <Link to="/" className="hover:text-gold-dark">Home</Link> /
        <Link to={`/catalog?category=${encodeURIComponent(product.category_name || '')}`} className="hover:text-gold-dark">
          {product.category_name}
        </Link>
        / <span className="text-ink/70">{product.title}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-card mb-4">
            <img src={product.images[activeImage]} alt={product.title} className="w-full h-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${
                    i === activeImage ? 'border-gold' : 'border-transparent'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow mb-3">{product.category_name}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight mb-3">{product.title}</h1>
          <div className="flex items-center gap-3 mb-5">
            <StarRating rating={product.rating} reviews={product.reviews_count} size={16} />
            <span className={`text-xs font-medium ${product.stock > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="font-mono text-3xl font-bold">{formatPKR(product.price)}</span>
            {product.old_price && (
              <>
                <span className="font-mono text-lg text-ink/40 line-through">{formatPKR(product.old_price)}</span>
                <span className="bg-gold/15 text-gold-dark text-xs font-semibold px-2.5 py-1 rounded-full">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          {product.delivery_fee > 0 && (
            <p className="text-sm text-ink/60 mb-3">Delivery fee: {formatPKR(product.delivery_fee)} per item</p>
          )}

          <p className="text-ink/70 leading-relaxed mb-6">{product.description}</p>

          {Object.keys(product.specs || {}).length > 0 && (
            <div className="border border-line rounded-2xl p-5 mb-6">
              <h4 className="font-display font-semibold mb-3">Specifications</h4>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between sm:block">
                    <dt className="text-ink/50">{k}</dt>
                    <dd className="font-medium sm:mt-0.5">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-line rounded-full">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:bg-cream rounded-full">
                  <Minus size={15} />
                </button>
                <span className="w-10 text-center font-mono">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="p-3 hover:bg-cream rounded-full"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <button
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty)}
              className="btn-outline flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={17} /> Add to Cart
            </button>
            <button
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="btn-gold flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap size={17} /> Buy Now
            </button>
          </div>

          {product.vendor_id && (
            <button onClick={handleMessageSeller} className="btn-outline w-full mb-8 flex items-center justify-center gap-2">
              <MessageCircle size={17} /> Message {product.vendor_name || 'Seller'}
            </button>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm text-ink/60 border-t border-line pt-5">
            <div className="flex items-center gap-2.5">
              <Truck size={17} className="text-gold-dark" /> Fast nationwide delivery
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={17} className="text-gold-dark" /> Quality guaranteed
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
