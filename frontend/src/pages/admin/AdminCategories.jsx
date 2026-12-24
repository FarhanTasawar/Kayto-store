import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import * as api from '../../services/api'
import AdminLayout from '../../components/AdminLayout.jsx'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadCategories = () => {
    api.getCategories().then((res) => setCategories(res.data)).catch(() => setCategories([]))
  }

  useEffect(loadCategories, [])

  const createCategory = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.createCategory({ name: name.trim(), slug: slug.trim().toLowerCase() })
      setName('')
      setSlug('')
      loadCategories()
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not create category')
    } finally {
      setLoading(false)
    }
  }

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return
    try {
      await api.deleteCategory(id)
      loadCategories()
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not delete category')
    }
  }

  return (
    <AdminLayout>
      <p className="eyebrow mb-2 text-gold">Catalog</p>
      <h1 className="font-display text-3xl font-semibold text-ink mb-8">Categories</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <form onSubmit={createCategory} className="bg-white border border-line rounded-2xl p-6 h-fit space-y-4">
          <h2 className="font-display text-lg font-semibold">Add Category</h2>
          <div>
            <label className="text-sm font-medium block mb-1.5">Category name</label>
            <input
              required
              value={name}
              onChange={(event) => {
                const value = event.target.value
                setName(value)
                if (!slug) setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
              }}
              className="w-full border border-line rounded-xl px-4 py-3"
              placeholder="Electronics"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Slug</label>
            <input required value={slug} onChange={(event) => setSlug(event.target.value)} className="w-full border border-line rounded-xl px-4 py-3" placeholder="electronics" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-60">{loading ? 'Adding...' : 'Add Category'}</button>
        </form>

        <div className="lg:col-span-2 bg-white border border-line rounded-2xl overflow-hidden">
          {categories.length === 0 ? (
            <p className="py-12 text-center text-ink/50">No categories</p>
          ) : (
            <div className="divide-y divide-line">
              {categories.map((category) => (
                <div key={category.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{category.name}</p>
                    <p className="text-xs text-ink/50">{category.slug}</p>
                  </div>
                  <button onClick={() => deleteCategory(category.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" aria-label={`Delete ${category.name}`}>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
