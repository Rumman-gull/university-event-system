import { useState } from 'react'
import { BookOpen, Cpu, Landmark, Trophy, Wrench, Users, CalendarDays } from 'lucide-react'

const icons = { Academic: BookOpen, Technology: Cpu, Sports: Trophy, Cultural: Landmark, Workshop: Wrench, Society: Users }

// Shows the event image, or a designed fallback with a category icon if it fails to load.
export default function EventImage({ event, className = '', zoom = false }) {
  const [failed, setFailed] = useState(false)
  const Icon = icons[event.category] || CalendarDays

  if (failed || !event.image) {
    return (
      <div role="img" aria-label={`${event.title} (image unavailable)`} className={`flex items-center justify-center bg-gradient-to-br from-primary to-primary-dark text-secondary ${className}`}>
        <Icon size={44} strokeWidth={1.5} aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
      <img
        src={event.image}
        alt={`${event.title} – ${event.category} event`}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${zoom ? 'transition-transform duration-300 ease-in-out group-hover:scale-105' : ''}`}
      />
    </div>
  )
}
