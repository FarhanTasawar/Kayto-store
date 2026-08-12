import { Star } from 'lucide-react'

export default function StarRating({ rating = 0, reviews, size = 14 }) {
  const rounded = Math.round(rating)
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            className={n <= rounded ? 'fill-gold text-gold' : 'fill-transparent text-line'}
            strokeWidth={1.5}
          />
        ))}
      </div>
      {reviews !== undefined && (
        <span className="text-xs text-ink/50 font-mono">({reviews})</span>
      )}
    </div>
  )
}
