import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Phone, Mail, MessageCircle, Truck, ShieldCheck, RotateCcw, X } from 'lucide-react'
import * as api from '../services/api'
import ProductCard from '../components/ProductCard.jsx'
import DealCountdown from '../components/DealCountdown.jsx'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [promotionPopup, setPromotionPopup] = useState(null)

  useEffect(() => {
    Promise.allSettled([
      api.getCategories(),
      api.getProducts({ featured: true }),
      api.getActivePromotions(),
    ])
      .then(([catResult, featuredResult, promoResult]) => {
        if (catResult.status === 'fulfilled') setCategories(catResult.value.data)

        if (featuredResult.status === 'fulfilled') {
          setFeatured(featuredResult.value.data.slice(0, 8))
        }

        if (featuredResult.status === 'fulfilled' && featuredResult.value.data.length === 0) {
          api.getProducts({ sort: 'newest' })
            .then((fallback) => setFeatured(fallback.data.slice(0, 8)))
            .catch(() => setFeatured([]))
        }

        if (promoResult.status !== 'fulfilled') return
        const promoRes = promoResult.value
        const live = (promoRes.data || []).find((promo) =>
          promo.active &&
          new Date(promo.start_date) <= new Date() &&
          new Date(promo.end_date) >= new Date()
        )
        if (live) {
          if (sessionStorage.getItem(`promo_seen_${live.id}`) !== '1') {
            setPromotionPopup(live)
          }
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const dismissPromotion = () => {
    if (promotionPopup) sessionStorage.setItem(`promo_seen_${promotionPopup.id}`, '1')
    setPromotionPopup(null)
  }

  return (
    <div>
      {promotionPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/60">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
            <button
              type="button"
              onClick={dismissPromotion}
              className="absolute right-4 top-4 p-2 rounded-full hover:bg-cream"
              aria-label="Close promotion"
            >
              <X size={18} />
            </button>
            <p className="eyebrow text-gold-dark mb-2">Limited Time Offer</p>
            <h2 className="font-display text-3xl font-semibold mb-3">{promotionPopup.title}</h2>
            <p className="text-4xl font-mono font-bold text-gold-dark mb-3">
              {promotionPopup.discount_percent}% OFF
            </p>
            <p className="text-sm text-ink/60 mb-6">
              {promotionPopup.product_ids?.length || 0} selected product(s) are now on sale.
            </p>
            <Link
              to={`/catalog`}
              onClick={dismissPromotion}
              className="btn-gold inline-flex"
            >
              Shop the Sale <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
      {/* HERO */}
      <section className="relative bg-ink text-cream overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/images/hero-1.png"
            alt="Luxurious performance trainers"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20" />
        </div>
        <div className="container-kayto relative py-24 md:py-36">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="eyebrow text-gold mb-5"
          >
            New Season · Curated Drops
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95] max-w-2xl"
          >
            You Deserve<br /> The <span className="italic text-gold">Finer</span> Things
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 max-w-md text-cream/70 text-[15px] leading-relaxed"
          >
            Discover Kayto's latest collection of accessories, jewelry, shoes and beauty —
            handpicked for comfort, quality and everyday elegance.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <Link to="/catalog" className="btn-gold">
              Shop Now <ArrowRight size={16} />
            </Link>
            <Link to="/catalog?category=jewelry" className="border border-cream/25 text-cream px-6 py-3 rounded-full font-semibold hover:bg-white/10 transition-colors">
              Explore Jewelry
            </Link>
          </motion.div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-line bg-white">
        <div className="container-kayto py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-3">
            <Truck size={18} className="text-gold-dark" />
            <span>Nationwide delivery across Pakistan</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-gold-dark" />
            <span>100% authentic, quality-checked products</span>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw size={18} className="text-gold-dark" />
            <span>Easy 7-day return policy</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-kayto py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Browse</p>
            <h2 className="font-display text-3xl font-semibold">Shop by Category</h2>
          </div>
          <Link to="/catalog" className="hidden sm:flex items-center gap-1.5 text-sm font-medium hover:text-gold-dark">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?category=${cat.slug}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-ink"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
              <span className="absolute bottom-3 left-3 right-3 text-cream text-sm font-semibold leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* DEAL COUNTDOWN BANNER */}
      <DealCountdown />

      {/* FEATURED PRODUCTS */}
      <section className="container-kayto py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Handpicked</p>
            <h2 className="font-display text-3xl font-semibold">Featured Products</h2>
          </div>
          <Link to="/catalog" className="hidden sm:flex items-center gap-1.5 text-sm font-medium hover:text-gold-dark">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl bg-line/40 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* CONTACT / SHOWCASE SECTION */}
      <section className="bg-ink text-cream py-16">
        <div className="container-kayto">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="eyebrow text-gold mb-2">Visit The Store</p>
              <h2 className="font-display text-3xl font-semibold">A Glimpse Inside Kayto</h2>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {['women-1.png', 'shoes-2.png', 'jewelry-1.png', 'beauty-1.png', 'men-2.png'].map((img, i) => (
              <div
                key={img}
                className={`rounded-2xl overflow-hidden aspect-[3/4] ${i === 0 ? 'col-span-2 row-span-2 md:col-span-1 md:row-span-2' : ''}`}
              >
                <img src={`/images/${img}`} alt="Kayto showcase" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
              <a href="tel:+923169502205" className="flex items-center gap-2.5 hover:text-gold">
                <Phone size={16} className="text-gold" /> 0316-9502205
              </a>
              <a href="mailto:faani948@gmail.com" className="flex items-center gap-2.5 hover:text-gold">
                <Mail size={16} className="text-gold" /> faani948@gmail.com
              </a>
            </div>
            <a href="https://wa.me/923169502205" target="_blank" rel="noreferrer" className="btn-gold">
              <MessageCircle size={17} /> Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
