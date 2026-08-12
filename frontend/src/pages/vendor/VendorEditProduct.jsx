import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as api from '../../services/api'
import CategorySelect from '../../components/CategorySelect.jsx'
import ProductImageUploader from '../../components/ProductImageUploader.jsx'

export default function VendorEditProduct() {
  const { id } = useParams()
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    stock: 0,
    delivery_fee: '',
    images: [],
    category_id: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.getProduct(id).then((res) => {
      const p = res.data
      setForm({
        title: p.title,
        description: p.description || '',
        price: p.price,
        stock: p.stock || 0,
        delivery_fee: p.delivery_fee || '',
        images: p.images || [],
        category_id: p.category_id || '',
      })
    }).catch(() => alert('Could not load product')).finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.category_id) {
      setError('Please select a category from the dropdown.')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form }
      payload.delivery_fee = Number(payload.delivery_fee) || 0
      await api.updateMyVendorProduct(id, payload)
      navigate('/vendor')
    } catch (err) {
      setError(err.response?.data?.detail || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container-kayto py-10 max-w-xl">
      <h1 className="font-display text-2xl font-semibold mb-6">Edit Product</h1>
      {loading ? <div>Loading...</div> : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm block mb-1">Title</label>
            <input required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full border border-line rounded-xl px-4 py-3" />
          </div>
          <div>
            <label className="text-sm block mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full border border-line rounded-xl px-4 py-3" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm block mb-1">Price</label>
              <input type="number" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="w-full border border-line rounded-xl px-4 py-3" />
            </div>
            <div>
              <label className="text-sm block mb-1">Stock</label>
              <input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} className="w-full border border-line rounded-xl px-4 py-3" />
            </div>
          </div>
          <div>
            <label className="text-sm block mb-1">Delivery Fee (PKR)</label>
            <input type="number" value={form.delivery_fee} onChange={(e) => setForm((f) => ({ ...f, delivery_fee: e.target.value }))} className="w-full border border-line rounded-xl px-4 py-3" />
          </div>
          <div>
            <label className="text-sm block mb-1">Category</label>
            <CategorySelect value={form.category_id} onChange={(val) => setForm((f) => ({ ...f, category_id: val }))} />
          </div>

          <ProductImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />

          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={saving} className="btn-gold">{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      )}
    </div>
  )
}
