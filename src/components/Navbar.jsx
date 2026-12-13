import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Explore Events' },
  { to: '/events/new', label: 'Create Event' },
  { to: '/registration', label: 'My Registrations' },
]

const linkClass = ({ isActive }) =>
  `relative px-3 py-2 text-sm font-semibold font-heading rounded-md transition-colors duration-200 ${
    isActive ? 'text-primary' : 'text-ink-soft hover:text-primary'
  }`

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname])

  // Close with Escape.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="container-page flex h-16 items-center justify-between md:h-[72px]">
        <Link to="/" aria-label="University Events home" className="rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded bg-secondary" aria-hidden="true" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link to="/events" className="btn btn-primary">Explore Events</Link>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-primary hover:bg-slate-100 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile navigation"
        className={`grid overflow-hidden border-t border-line bg-white transition-all duration-200 ease-in-out md:hidden ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] border-t-0 opacity-0'
        }`}
        inert={!open}
      >
        <ul className="min-h-0 space-y-1 px-4 py-3">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-3 font-heading text-[15px] font-semibold ${
                    isActive ? 'bg-slate-100 text-primary' : 'text-ink-soft hover:bg-slate-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
