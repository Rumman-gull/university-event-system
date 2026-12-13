import { Link } from 'react-router-dom'
import EventImage from './EventImage'
import CategoryBadge from './CategoryBadge'
import EventMetadata from './EventMetadata'

export default function EventCard({ event }) {
  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden">
      <EventImage event={event} zoom className="h-44 w-full shrink-0" />
      <div className="flex flex-1 flex-col p-5">
        <CategoryBadge category={event.category} />
        <h3 className="mt-3 text-[18px] font-bold leading-snug">{event.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{event.description}</p>
        <div className="mt-4 flex-1"><EventMetadata event={event} /></div>
        {/* The link's ::after stretches over the card, so the whole card is clickable. */}
        <Link
          to={`/events/${event.id}`}
          aria-label={`View details for ${event.title}`}
          className="btn btn-outline mt-5 w-full after:absolute after:inset-0 after:rounded-xl after:content-['']"
        >
          View Details
        </Link>
      </div>
    </article>
  )
}
