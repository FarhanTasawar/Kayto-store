import { useEffect, useState } from 'react'
import { Tag, Trash2, Sparkles } from 'lucide-react'
import * as api from '../../services/api'
import VendorNav from '../../components/VendorNav.jsx'

const QUICK_PRESETS = [
  { label: '14th August — Independence Day Sale', discount: 20 },
  { label: 'New Year Sale', discount: 25 },
  { label: 'Flash Sale — Weekend Only', discount: 15 },
]

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function VendorPromotions() {
  const [products, setProducts] = useState([])
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const now = new Date()
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)

  const [form, setForm] = useState({
    title: '',
    discount_percent: 20,
    product_ids: [],
    start_date: toLocalInputValue(now),
    end_date: toLocalInputValue(inTwoWeeks),
  })

  const load = () => {
    setLoading(true)
    Promise.all([api.getMyVendorProducts(), api.getMyPromotions()])
      .then(([prodRes, promoRes]) => {
        setProducts(prodRes.data)
        setPromotions(promoRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const toggleProduct = (id) => {
    setForm((f) => ({
      ...f,
      product_ids: f.product_ids.includes(id) ? f.product_ids.filter((p) => p !== id) : [...f.product_ids, id],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.product_ids.length === 0) {
      setError('Select at least one product to include in the sale.')
      return
    }
    setSaving(true)
    try {
      await api.createPromotion({
        title: form.title,
        discount_percent: Number(form.discount_percent),
        product_ids: form.product_ids,
        start_date: new Date(form.start_date).toISOString(),
        end_date: new Date(form.end_date).toISOString(),
      })
      setForm((f) => ({ ...f, title: '', product_ids: [] }))
      load()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create promotion')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this promotion?')) return
    try {
      await api.deletePromotion(id)
      setPromotions((p) => p.filter((x) => x.id !== id))
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete')
    }
  }

  return (
    <div className="container-kayto py-10">
      <VendorNav />
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold flex items-center gap-2">
          <Sparkles size={22} className="text-gold-dark" /> Promotions &amp; Seasonal Sales
        </h1>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-card p-6 space-y-4 h-fit">
            <h2 className="font-display text-lg font-semibold mb-2">Create a Sale</h2>
            <p className="text-xs text-ink/50 -mt-2">
              The discount is applied to your selected products as soon as you launch — buyers will see the sale price and a strikethrough of the original price right away.
            </p>

            <div className="flex flex-wrap gap-2 mb-2">
              {QUICK_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.label}
                  onClick={() => setForm((f) => ({ ...f, title: preset.label, discount_percent: preset.discount }))}
                  className="text-xs px-3 py-1.5 rounded-full border border-line hover:border-gold hover:bg-gold/10"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div>
              <label className="text-sm block mb-1">Sale Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. 14th August Independence Day Sale"
                className="w-full border border-line rounded-xl px-4 py-3"
              />
            </div>

            <div>
              <label className="text-sm block mb-1">Discount (%)</label>
              <input
                type="number"
                min="1"
                max="90"
                required
                value={form.discount_percent}
                onChange={(e) => setForm((f) => ({ ...f, discount_percent: e.target.value }))}
                className="w-full border border-line rounded-xl px-4 py-3"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm block mb-1">Starts</label>
                <input
                  type="datetime-local"
                  required
                  value={form.start_date}
                  onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                  className="w-full border border-line rounded-xl px-3 py-3 text-sm"
                />
              </div>
              <div>
                <label className="text-sm block mb-1">Ends</label>
                <input
                  type="datetime-local"
                  required
                  value={form.end_date}
                  onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                  className="w-full border border-line rounded-xl px-3 py-3 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-sm block mb-2">Apply to products</label>
              {products.length === 0 ? (
                <p className="text-xs text-ink/50">You don't have any products yet.</p>
              ) : (
                <div className="max-h-48 overflow-y-auto border border-line rounded-xl divide-y divide-line">
                  {products.map((p) => (
                    <label key={p.id} className="flex items-center gap-3 px-4 py-2.5 text-sm cursor-pointer hover:bg-cream">
                      <input
                        type="checkbox"
                        checked={form.product_ids.includes(p.id)}
                        onChange={() => toggleProduct(p.id)}
                        className="accent-gold"
                      />
                      {p.images?.[0] && <img src={p.images[0]} alt="" className="w-8 h-8 rounded object-cover" />}
                      <span className="flex-1 line-clamp-1">{p.title}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={saving} className="btn-gold w-full disabled:opacity-60">
              {saving ? 'Creating...' : 'Launch Promotion'}
            </button>
          </form>

          <div>
            <h2 className="font-display text-lg font-semibold mb-4">Your Promotions</h2>
            {promotions.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-line rounded-2xl">
                <Tag size={32} className="mx-auto mb-3 text-ink/30" />
                <p className="text-ink/50">No promotions yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {promotions.map((promo) => {
                  const now = new Date()
                  // The discount is applied to the product the moment the
                  // promotion is created, so it's "live" until it's deleted
                  // or its end date passes.
                  const isLive = promo.active &&
                    new Date(promo.start_date) <= now &&
                    new Date(promo.end_date) >= now
                  return (
                    <div key={promo.id} className="bg-white rounded-2xl shadow-card p-5 flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{promo.title}</p>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isLive ? 'bg-emerald-100 text-emerald-700' : 'bg-line text-ink/50'}`}>
                            {isLive ? 'LIVE' : 'SCHEDULED / ENDED'}
                          </span>
                        </div>
                        <p className="text-sm text-gold-dark font-mono font-semibold mb-1">-{promo.discount_percent}% off</p>
                        <p className="text-xs text-ink/50">{new Date(promo.start_date).toLocaleDateString()} — {new Date(promo.end_date).toLocaleDateString()}</p>
                        <p className="text-xs text-ink/50">{promo.product_ids.length} product(s)</p>
                      </div>
                      <button onClick={() => handleDelete(promo.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
