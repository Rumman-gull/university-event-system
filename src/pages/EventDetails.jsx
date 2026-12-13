import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, ArrowLeft, Lock, SearchX } from 'lucide-react'
import { isPastEvent, formatEventDate, formatTimeRange } from '../utils/dateUtils'
import { useRegistrations } from '../hooks/useRegistrations'
import { useEvents } from '../hooks/useEvents'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import EventImage from '../components/EventImage'
import CategoryBadge from '../components/CategoryBadge'
import EventMetadata from '../components/EventMetadata'
import EmptyState from '../components/EmptyState'

export default function EventDetails() {
  const { id } = useParams()
  const { getEventById } = useEvents()
  const event = getEventById(id)
  const { hasRegistrationForEvent, getEventRegistrations } = useRegistrations()
  useDocumentTitle(event ? event.title : 'Event not found')

  if (!event) {
    return (
      <div className="container-page py-16">
        <EmptyState icon={SearchX} title="Event not found" description="We could not find an event with that link. It may have been removed or the address may be wrong." actionLabel="Back to Events" actionTo="/events" />
      </div>
    )
  }

  const past = isPastEvent(event)
  const registeredCount = getEventRegistrations(event.id).length
  const full = registeredCount >= event.capacity
  const registered = hasRegistrationForEvent(event.id)

  let panel
  if (registered) {
    panel = (
      <>
        <div className="flex items-center gap-2 rounded-lg bg-success/10 px-4 py-3 font-heading text-sm font-bold text-success">
          <CheckCircle2 size={18} aria-hidden="true" /> Registered
        </div>
        <Link to="/registration" className="btn btn-outline w-full">View My Registrations</Link>
      </>
    )
  } else if (past) {
    panel = (
      <>
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-ink-soft"><Lock size={16} aria-hidden="true" /> Registration closed.</div>
        <button type="button" className="btn btn-primary w-full" disabled>Register Now</button>
      </>
    )
  } else if (full) {
    panel = (
      <>
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-ink-soft"><Lock size={16} aria-hidden="true" /> Event capacity reached.</div>
        <button type="button" className="btn btn-primary w-full" disabled>Register Now</button>
      </>
    )
  } else {
    panel = <Link to={`/events/${event.id}/register`} className="btn btn-primary btn-lg w-full">Register Now</Link>
  }

  return (
    <div className="container-page py-8 md:py-12">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-primary">
        <ArrowLeft size={16} aria-hidden="true" /> All events
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <article>
          <EventImage event={event} className="aspect-[16/9] w-full rounded-2xl border border-line" />
          <div className="mt-6"><CategoryBadge category={event.category} featured={event.featured} /></div>
          <h1 className="mt-3 text-[27px] font-extrabold leading-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-5 max-w-prose text-base leading-relaxed text-ink-soft">{event.fullDescription}</p>

          <h2 className="mt-8 text-xl font-bold">Event details</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              ['Date', formatEventDate(event, 'EEEE, d MMMM yyyy')],
              ['Time', formatTimeRange(event)],
              ['Venue', event.venue],
              ['Organizer', event.organizer],
              ['Capacity', `${event.capacity} seats`],
            ].map(([label, value]) => (
              <div key={label} className="card p-4">
                <dt className="text-xs font-semibold text-muted">{label}</dt>
                <dd className="mt-1 font-heading text-[15px] font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </article>

        <aside aria-label="Registration information" className="lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 p-5 sm:p-6">
            <h2 className="text-lg font-bold">Registration</h2>
            <EventMetadata event={event} showOrganizer size="md" />
            <div className="space-y-3 border-t border-line pt-5">{panel}</div>
            <p className="text-xs text-muted">
              Capacity is a sample project feature. It counts only registrations made in this browser, not university-wide sign-ups.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
