import StarRating from './StarRating.jsx'

export default function FilterSidebar({ categories, filters, setFilters, onClear }) {
  return (
    <div className="space-y-8">
      <div>
        <h4 className="font-display text-base font-semibold mb-3">Category</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <input
              type="radio"
              name="category"
              checked={!filters.category}
              onChange={() => setFilters((f) => ({ ...f, category: '' }))}
              className="accent-gold"
            />
            All Categories
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={filters.category === cat.slug}
                onChange={() => setFilters((f) => ({ ...f, category: cat.slug }))}
                className="accent-gold"
              />
              {cat.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-display text-base font-semibold mb-3">Price Range</h4>
        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono text-xs text-ink/50">Rs {filters.minPrice}</span>
          <span className="text-ink/30">—</span>
          <span className="font-mono text-xs text-ink/50">Rs {filters.maxPrice}</span>
        </div>
        <input
          type="range"
          min={0}
          max={20000}
          step={100}
          value={filters.maxPrice}
          onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="w-full accent-gold"
        />
      </div>

      <div>
        <h4 className="font-display text-base font-semibold mb-3">Minimum Rating</h4>
        <div className="space-y-2">
          {[4, 3, 0].map((r) => (
            <label key={r} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={filters.minRating === r}
                onChange={() => setFilters((f) => ({ ...f, minRating: r }))}
                className="accent-gold"
              />
              {r === 0 ? 'Any Rating' : <StarRating rating={r} />}
            </label>
          ))}
        </div>
      </div>

      <button onClick={onClear} className="text-sm font-medium text-gold-dark hover:underline">
        Clear all filters
      </button>
    </div>
  )
}
