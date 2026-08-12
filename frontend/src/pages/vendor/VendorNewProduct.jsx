import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../../services/api'
import CategorySelect from '../../components/CategorySelect.jsx'
import ProductImageUploader from '../../components/ProductImageUploader.jsx'

export default function VendorNewProduct() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    stock: 0,
    delivery_fee: '',
    images: [],
    category_id: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.category_id) {
      setError('Please select a category from the dropdown.')
      return
    }
    setLoading(true)
    try {
      const payload = { ...form }
      payload.price = Number(payload.price) || 0
      payload.stock = Number(payload.stock) || 0
      payload.delivery_fee = Number(payload.delivery_fee) || 0
      // Backend resolves category_id (or category_slug/category_name) -- we
      // only ever send category_id here since the dropdown enforces it.
      await api.createMyVendorProduct(payload)
      navigate('/vendor')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-kayto py-10 max-w-xl">
      <h1 className="font-display text-2xl font-semibold mb-6">Add Product</h1>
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
          <p className="text-xs text-ink/40 mt-1">Categories are managed by Kayto — pick the closest match.</p>
        </div>

        <ProductImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={loading} className="btn-gold">{loading ? 'Saving...' : 'Create Product'}</button>
      </form>
    </div>
  )
}
