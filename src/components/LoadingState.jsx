export function EventCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="skeleton h-44 rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-20" />
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  )
}

export default function LoadingState({ count = 6 }) {
  return (
    <div role="status" aria-label="Loading events" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => <EventCardSkeleton key={i} />)}
    </div>
  )
}
