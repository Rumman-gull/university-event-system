import { Link } from 'react-router-dom'
import Logo from './Logo'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="mt-20 bg-primary-dark text-slate-300">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[2fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            One place to find campus events, register in a minute, and keep track of what you have signed up for.
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <h2 className="font-heading text-sm font-bold text-white">Navigate</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/">Home</Link></li>
            <li><Link className="hover:text-white" to="/events">Explore Events</Link></li>
            <li><Link className="hover:text-white" to="/events/new">Create Event</Link></li>
            <li><Link className="hover:text-white" to="/registration">My Registrations</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-5 text-xs text-slate-400 sm:flex-row sm:justify-between">
          <p>&copy; {YEAR} University Event Management System.</p>
          <p>Academic project for Advanced Front-End Development. Not an official university service.</p>
        </div>
      </div>
    </footer>
  )
}
