import { Calendar, Clock, MapPin, User } from 'lucide-react'
import { formatEventDate, formatTimeRange } from '../utils/dateUtils'

// Compact list of date / time / venue (and optionally organizer).
export default function EventMetadata({ event, showOrganizer = false, size = 'sm' }) {
  const text = size === 'sm' ? 'text-[13px]' : 'text-sm'
  const rows = [
    { icon: Calendar, label: 'Date', value: formatEventDate(event) },
    { icon: Clock, label: 'Time', value: formatTimeRange(event) },
    { icon: MapPin, label: 'Venue', value: event.venue },
  ]
  if (showOrganizer) rows.push({ icon: User, label: 'Organizer', value: event.organizer })

  return (
    <dl className={`space-y-2 ${text} text-ink-soft`}>
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-2.5">
          <Icon size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          <dt className="sr-only">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
