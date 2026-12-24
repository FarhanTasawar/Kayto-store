import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, X } from 'lucide-react'
import * as api from '../../services/api.js'
import AdminLayout from '../../components/AdminLayout.jsx'
import ProductImageUploader from '../../components/ProductImageUploader.jsx'
import { formatPKR } from '../../utils/format.js'

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    old_price: '',
    stock: '',
    delivery_fee: '',
    category_id: '',
    vendor_id: '',
    images: [],
    specs: {},
    is_featured: false,
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [prodsRes, catsRes, vendorsRes] = await Promise.all([
        api.getProducts({}),
        api.getCategories(),
        api.getVendors(),
      ])
      setProducts(prodsRes.data)
      setCategories(catsRes.data)
      setVendors(vendorsRes.data)
    } finally {
      setLoading(false)
    }
  }

  const openModal = (product = null) => {
    if (product) {
      setEditId(product.id)
      setForm({
        title: product.title,
        description: product.description || '',
        price: product.price,
        old_price: product.old_price || '',
        stock: product.stock,
        delivery_fee: product.delivery_fee || '',
        category_id: product.category_id,
        vendor_id: product.vendor_id || '',
        images: product.images || [],
        specs: product.specs || {},
        is_featured: product.is_featured,
      })
    } else {
      setEditId(null)
      setForm({ title: '', description: '', price: '', old_price: '', stock: '', delivery_fee: '', category_id: '', vendor_id: '', images: [], specs: {}, is_featured: false })
    }
    setShowModal(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) || '' : value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        old_price: form.old_price ? Number(form.old_price) : null,
        stock: Number(form.stock),
        delivery_fee: Number(form.delivery_fee) || 0,
        category_id: form.category_id || null,
        vendor_id: form.vendor_id || null,
        images: form.images,
        specs: form.specs,
        is_featured: form.is_featured,
      }

      if (editId) {
        await api.updateProduct(editId, payload)
      } else {
        await api.createProduct(payload)
      }

      setShowModal(false)
      await loadData()
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await api.deleteProduct(id)
      await loadData()
    } catch (err) {
      alert('Error: ' + (err.response?.data?.detail || err.message))
    }
  }

  return (
    <AdminLayout>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="eyebrow mb-2 text-gold">Inventory</p>
            <h1 className="font-display text-3xl font-semibold text-ink">Products</h1>
          </div>
          <button onClick={() => openModal()} className="btn-gold flex items-center gap-2">
            <Plus size={17} /> New Product
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-ink/50">Loading products...</div>
        ) : (
          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-cream border-b border-line">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Title</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Category</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Price</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Delivery Fee</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Stock</th>
                    <th className="px-6 py-3 text-left font-semibold text-ink/60">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-cream/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {p.images?.[0] && <img src={p.images[0]} alt="" className="w-8 h-8 rounded object-cover" />}
                          <span className="font-medium line-clamp-1">{p.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-ink/70">{p.category_name}</td>
                      <td className="px-6 py-4 font-mono font-semibold">{formatPKR(p.price)}</td>
                      <td className="px-6 py-4 font-mono font-semibold">{formatPKR(p.delivery_fee || 0)}</td>
                      <td className="px-6 py-4">
                        <span className={p.stock > 0 ? 'text-emerald-600 font-semibold' : 'text-red-600 font-semibold'}>{p.stock}</span>
                      </td>
                      <td className="px-6 py-4 flex items-center gap-2">
                        <button onClick={() => openModal(p)} className="p-2 rounded-lg hover:bg-amber-50 text-amber-600">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-ink/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-line px-6 py-4 flex items-center justify-between">
              <h2 className="font-display font-semibold text-lg">{editId ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-cream rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={form.title}
                  onChange={handleChange}
                  className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-1.5">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Price (PKR) *</label>
                  <input
                    type="number"
                    name="price"
                    required
                    value={form.price}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Old Price (PKR)</label>
                  <input
                    type="number"
                    name="old_price"
                    value={form.old_price}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    required
                    value={form.stock}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Delivery Fee (PKR)</label>
                  <input
                    type="number"
                    name="delivery_fee"
                    value={form.delivery_fee}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Category *</label>
                  <select
                    name="category_id"
                    required
                    value={form.category_id}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold bg-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Seller</label>
                  <select
                    name="vendor_id"
                    value={form.vendor_id}
                    onChange={handleChange}
                    className="w-full border border-line rounded-xl px-4 py-2.5 text-sm outline-none focus:border-gold bg-white"
                  >
                    <option value="">Unassigned / Store product</option>
                    {vendors.map((vendor) => (
                      <option key={vendor.id} value={vendor.id}>{vendor.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <ProductImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={form.is_featured}
                  onChange={handleChange}
                  className="accent-gold rounded"
                />
                <span className="text-sm font-medium">Featured Product</span>
              </label>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">
                  Cancel
                </button>
                <button type="submit" className="btn-gold flex-1">
                  {editId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
