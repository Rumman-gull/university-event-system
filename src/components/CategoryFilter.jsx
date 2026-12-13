export const FILTER_OPTIONS = ['All Events', 'Academic', 'Technology', 'Sports', 'Cultural', 'Workshop', 'Society']

export default function CategoryFilter({ value, onChange }) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {FILTER_OPTIONS.map((option) => {
        const active = value === option
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={`rounded-full border px-4 py-1.5 font-heading text-[13px] font-semibold transition-colors duration-200 ${
              active ? 'border-primary bg-primary text-white' : 'border-line bg-white text-ink-soft hover:border-primary hover:text-primary'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
