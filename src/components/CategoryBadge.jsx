export default function CategoryBadge({ category, featured = false }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
      {featured && <span className="h-1.5 w-1.5 rounded-full bg-secondary" aria-hidden="true" />}
      {category}
    </span>
  )
}
