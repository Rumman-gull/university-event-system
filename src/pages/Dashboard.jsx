import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { CalendarCheck, CalendarClock, CalendarX, ClipboardList } from 'lucide-react'
import { formatTimestamp, getEventStart, isPastEvent } from '../utils/dateUtils'
import { useRegistrations } from '../hooks/useRegistrations'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import EventImage from '../components/EventImage'
import EventMetadata from '../components/EventMetadata'
import CategoryBadge from '../components/CategoryBadge'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import SectionHeader from '../components/SectionHeader'
import { useEvents } from '../hooks/useEvents'

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={22} aria-hidden="true" /></span>
      <div>
        <p className="font-heading text-2xl font-extrabold leading-none">{value}</p>
        <p className="mt-1 text-sm text-ink-soft">{label}</p>
      </div>
    </div>
  )
}

function RegistrationItem({ item, onCancel }) {
  const { event, registration, past } = item
  return (
    <li className="card flex flex-col overflow-hidden sm:flex-row">
      <EventImage event={event} className="h-40 w-full shrink-0 sm:h-auto sm:w-52" />
      <div className="flex flex-1 flex-col gap-4 p-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={event.category} />
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${past ? 'bg-slate-100 text-ink-soft' : 'bg-success/10 text-success'}`}>
              {past ? <CalendarX size={13} aria-hidden="true" /> : <CalendarCheck size={13} aria-hidden="true" />}
              {past ? 'Completed' : 'Upcoming'}
            </span>
          </div>
          <h3 className="mt-2 text-[18px] font-bold leading-snug">{event.title}</h3>
          <div className="mt-3"><EventMetadata event={event} /></div>
          <p className="mt-3 text-xs text-muted">Registered on {formatTimestamp(registration.registeredAt)}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col">
          <Link to={`/events/${event.id}`} className="btn btn-outline" aria-label={`View details for ${event.title}`}>View Details</Link>
          {!past && (
            <button type="button" className="btn btn-outline text-danger hover:!border-danger hover:!bg-danger/5" onClick={() => onCancel(item)} aria-label={`Cancel registration for ${event.title}`}>
              Cancel Registration
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

export default function Dashboard() {
  useDocumentTitle('My Registrations')
  const { registrations, cancelRegistration } = useRegistrations()
  const { getEventById } = useEvents()
  const [pending, setPending] = useState(null)

  const items = useMemo(() => {
    return registrations
      .map((registration) => {
        const event = getEventById(registration.eventId)
        return event ? { event, registration, past: isPastEvent(event) } : null
      })
      .filter(Boolean)
  }, [getEventById, registrations])

  const upcoming = items.filter((i) => !i.past).sort((a, b) => getEventStart(a.event) - getEventStart(b.event))
  const completed = items.filter((i) => i.past).sort((a, b) => getEventStart(b.event) - getEventStart(a.event))

  const confirmCancel = () => {
    if (!pending) return
    const result = cancelRegistration(pending.registration.id)
    if (result.ok) toast.success(`Registration for ${pending.event.title} cancelled.`)
    else toast.error(result.message)
    setPending(null)
  }

  return (
    <div className="container-page py-10 md:py-14">
      <SectionHeader as="h1" large title="My Registrations" description="Keep track of the university events you've signed up for." />

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ClipboardList}
            title="No events registered yet."
            description="You haven't registered for any university events. Discover what's happening and find something exciting to join."
            actionLabel="Explore Events"
            actionTo="/events"
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <StatCard icon={ClipboardList} label="Total Registrations" value={items.length} />
            <StatCard icon={CalendarClock} label="Upcoming Events" value={upcoming.length} />
            <StatCard icon={CalendarCheck} label="Completed Events" value={completed.length} />
          </div>

          {upcoming.length > 0 && (
            <section className="mt-10" aria-labelledby="upcoming-regs">
              <h2 id="upcoming-regs" className="text-xl font-bold">Upcoming</h2>
              <ul className="mt-4 space-y-4">{upcoming.map((item) => <RegistrationItem key={item.registration.id} item={item} onCancel={setPending} />)}</ul>
            </section>
          )}
          {completed.length > 0 && (
            <section className="mt-10" aria-labelledby="completed-regs">
              <h2 id="completed-regs" className="text-xl font-bold">Completed</h2>
              <ul className="mt-4 space-y-4">{completed.map((item) => <RegistrationItem key={item.registration.id} item={item} onCancel={setPending} />)}</ul>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pending)}
        title="Cancel this registration?"
        confirmLabel="Cancel Registration"
        cancelLabel="Keep Registration"
        onConfirm={confirmCancel}
        onCancel={() => setPending(null)}
      >
        <p className="font-semibold text-ink">{pending?.event.title}</p>
        <p className="mt-1">Cancelling removes your registration saved in this browser. You can register again later if seats are still available.</p>
      </ConfirmDialog>
    </div>
  )
}
