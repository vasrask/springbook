import { Star } from 'lucide-react'

interface StarRatingProps {
  value: number | null
  onChange: (rating: number | null) => void
}

export default function StarRating({
  value,
  onChange,
}: StarRatingProps) {
  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label="Book rating"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const selected = value !== null && star <= value

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(value === star ? null : star)}
            aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
            aria-pressed={value === star}
            className="rounded p-1 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            <Star
              size={28}
              fill={selected ? 'currentColor' : 'none'}
              className={
                selected
                  ? 'text-amber-400'
                  : 'text-stone-300 hover:text-amber-400'
              }
            />
          </button>
        )
      })}

      <span className="ml-2 text-sm text-stone-500">
        {value === null ? 'Not rated' : `${value}/5`}
      </span>
    </div>
  )
}