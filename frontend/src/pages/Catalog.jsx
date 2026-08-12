import { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import * as api from '../services/api'
import ProductCard from '../components/ProductCard.jsx'
import FilterSidebar from '../components/FilterSidebar.jsx'

const DEFAULT_FILTERS = { category: '', maxPrice: 20000, minRating: 0 }

export default function Catalog() {
  const [searchParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('newest')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: searchParams.get('category') || '',
  })

  const search = searchParams.get('search') || ''

  useEffect(() => {
    api.getCategories().then((res) => setCategories(res.data))
  }, [])

  useEffect(() => {
    setFilters((f) => ({ ...f, category: searchParams.get('category') || '' }))
  }, [searchParams])

  useEffect(() => {
    setLoading(true)
    const params = {
      search: search || undefined,
      category: filters.category || undefined,
      max_price: filters.maxPrice,
      min_rating: filters.minRating || undefined,
      sort,
    }
    api
      .getProducts(params)
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false))
  }, [search, filters, sort])

  const heading = useMemo(() => {
    if (search) return `Results for "${search}"`
    const cat = categories.find((c) => c.slug === filters.category)
    return cat ? cat.name : 'All Products'
  }, [search, filters.category, categories])

  return (
    <div className="container-kayto py-10">
      <div className="mb-8">
        <p className="eyebrow mb-2">Catalog</p>
        <h1 className="font-display text-3xl font-semibold">{heading}</h1>
        <p className="text-sm text-ink/50 mt-1">{products.length} products found</p>
      </div>

      <div className="flex gap-10">
        <aside className="w-64 flex-shrink-0 hidden lg:block">
          <FilterSidebar
            categories={categories}
            filters={filters}
            setFilters={setFilters}
            onClear={() => setFilters(DEFAULT_FILTERS)}
          />
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 text-sm font-medium border border-line px-4 py-2 rounded-full"
            >
              <SlidersHorizontal size={15} /> Filters
            </button>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-ink/50 hidden sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border border-line rounded-full px-4 py-2 text-sm outline-none bg-white"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-2xl bg-line/40 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 text-ink/50">
              <p className="font-display text-xl mb-2">No products found</p>
              <p className="text-sm">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-cream p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg font-semibold">Filters</h3>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <FilterSidebar
              categories={categories}
              filters={filters}
              setFilters={setFilters}
              onClear={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
