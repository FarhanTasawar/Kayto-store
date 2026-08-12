import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as api from '../../services/api'
import ProductCard from '../../components/ProductCard.jsx'
import VendorNav from '../../components/VendorNav.jsx'

export default function VendorDashboard() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.getMyVendorProducts()
      .then((res) => setProducts(res.data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  const navigate = useNavigate()

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    try {
      await api.deleteMyVendorProduct(id)
      setProducts((p) => p.filter((x) => x.id !== id))
    } catch (err) {
      alert(err.response?.data?.detail || 'Delete failed')
    }
  }

  return (
    <div className="container-kayto py-10">
      <VendorNav />
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold">Seller Dashboard</h1>
        <Link to="/vendor/products/new" className="btn-gold">Add Product</Link>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : products.length === 0 ? (
        <div>No products yet. Add your first product.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((p) => (
            <div key={p.id} className="relative">
              <ProductCard product={p} />
              <div className="absolute top-2 right-2 flex flex-col gap-2">
                <button onClick={() => navigate(`/vendor/products/${p.id}/edit`)} className="bg-white/90 text-ink px-3 py-1 rounded-md text-xs">Edit</button>
                <button onClick={() => handleDelete(p.id)} className="bg-red-600 text-white px-3 py-1 rounded-md text-xs">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
