import { useEffect, useState } from 'react'
import * as api from '../services/api'

export default function CategorySelect({ value, onChange, required = true, className = '' }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <select
      required={required}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={loading}
      className={`w-full border border-line rounded-xl px-4 py-3 bg-white outline-none focus:border-gold ${className}`}
    >
      <option value="">{loading ? 'Loading categories...' : 'Select a category'}</option>
      {categories.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  )
}
