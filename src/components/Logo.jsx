import { GraduationCap } from 'lucide-react'

export default function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-secondary">
        <GraduationCap size={20} aria-hidden="true" />
      </span>
      <span className={`font-heading text-[17px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-primary'}`}>
        University Events
      </span>
    </span>
  )
}
