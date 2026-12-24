import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { motion } from 'framer-motion'
import StarRating from './StarRating.jsx'
import { formatPKR, discountPercent } from '../utils/format.js'
import { useCart } from '../context/CartContext.jsx'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const discount = discountPercent(product.price, product.old_price)
  const image = product.images?.find((src) => typeof src === 'string' && src.trim()) || '/images/hero-1.png'

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-cardHover transition-shadow duration-300"
    >
      <Link to={`/product/${product.id}`} className="block relative aspect-[4/5] overflow-hidden bg-cream">
        {image && (
          <img
            src={image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        )}
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-ink text-gold text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        {product.stock <= 0 && (
          <span className="absolute inset-0 bg-ink/60 flex items-center justify-center text-cream font-semibold text-sm tracking-wide">
            OUT OF STOCK
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault()
            if (product.stock > 0) addToCart(product, 1)
          }}
          className="absolute bottom-3 right-3 bg-cream/95 backdrop-blur p-2.5 rounded-full opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 hover:bg-gold"
          aria-label="Add to cart"
        >
          <ShoppingBag size={17} strokeWidth={1.75} />
        </button>
      </Link>
      <div className="p-4">
        <p className="eyebrow mb-1">{product.category_name}</p>
        <Link to={`/product/${product.id}`}>
          <h3 className="font-display text-[15px] font-medium leading-snug line-clamp-2 mb-2 hover:text-gold-dark transition-colors">
            {product.title}
          </h3>
        </Link>
        <StarRating rating={product.rating} reviews={product.reviews_count} />
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-mono font-semibold text-[15px]">{formatPKR(product.price)}</span>
          {product.old_price && (
            <span className="font-mono text-xs text-ink/40 line-through">{formatPKR(product.old_price)}</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}
