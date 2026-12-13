import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Cpu, Landmark, Trophy, Users, Wrench } from 'lucide-react'
import { isPastEvent, getEventStart, formatEventDate } from '../utils/dateUtils'
import EventCard from '../components/EventCard'
import EventImage from '../components/EventImage'
import SectionHeader from '../components/SectionHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvents } from '../hooks/useEvents'

const categories = [
  { label: 'Academic', filter: 'Academic', icon: BookOpen, text: 'Lectures, seminars, and research talks.' },
  { label: 'Technology', filter: 'Technology', icon: Cpu, text: 'Summits, contests, and demos.' },
  { label: 'Sports', filter: 'Sports', icon: Trophy, text: 'Tournaments, runs, and matches.' },
  { label: 'Cultural', filter: 'Cultural', icon: Landmark, text: 'Music, food, and heritage.' },
  { label: 'Workshops', filter: 'Workshop', icon: Wrench, text: 'Hands-on sessions to build skills.' },
  { label: 'Society Events', filter: 'Society', icon: Users, text: 'Clubs, careers, and community.' },
]

export default function Home() {
  useDocumentTitle('Home')
  const { events } = useEvents()

  const upcoming = events
    .filter((e) => !isPastEvent(e))
    .sort((a, b) => getEventStart(a) - getEventStart(b))
  const featured = upcoming.find((e) => e.featured) || upcoming[0] || events[0]

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="container-page grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-warning">University life, connected</p>
            <h1 className="text-[30px] font-extrabold leading-[1.1] sm:text-4xl lg:text-[44px]">Discover What&rsquo;s Happening on Campus.</h1>
            <p className="mt-5 max-w-xl text-base text-ink-soft sm:text-lg">
              Find university events, explore new opportunities, connect with your community, and never miss an experience worth attending.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/events" className="btn btn-primary btn-lg">Explore Events <ArrowRight size={18} aria-hidden="true" /></Link>
              <Link to="/registration" className="btn btn-outline btn-lg">My Registrations</Link>
            </div>
          </div>

          <Link to={`/events/${featured.id}`} className="group relative block rounded-2xl" aria-label={`Featured event: ${featured.title}`}>
            <EventImage event={featured} zoom className="aspect-[4/3] w-full rounded-2xl border border-line sm:aspect-[16/11]" />
            <span className="absolute left-4 top-4 rounded-full bg-secondary px-3 py-1 font-heading text-xs font-bold text-primary-dark">Featured event</span>
            <span className="absolute right-4 top-4 rounded-lg bg-white px-3 py-1.5 text-center font-heading shadow-md">
              <span className="block text-[11px] font-bold uppercase leading-none text-ink-soft">{formatEventDate(featured, 'MMM')}</span>
              <span className="block text-xl font-extrabold leading-tight text-primary">{formatEventDate(featured, 'd')}</span>
            </span>
            <span className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-lg sm:right-auto sm:max-w-[85%]">
              <span className="min-w-0">
                <span className="block truncate font-heading text-[15px] font-bold">{featured.title}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-success">
                  <Users size={14} aria-hidden="true" /> Registration open &middot; {featured.capacity} seats
                </span>
              </span>
            </span>
          </Link>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="container-page pt-16" aria-labelledby="upcoming-heading">
        <SectionHeader
          title={<span id="upcoming-heading">Upcoming Events</span>}
          description="Explore the latest activities happening around your university."
          action={<Link to="/events" className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-primary hover:underline">View All Events <ArrowRight size={16} aria-hidden="true" /></Link>}
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {upcoming.slice(0, 4).map((event) => <EventCard key={event.id} event={event} />)}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page pt-16" aria-labelledby="categories-heading">
        <SectionHeader title={<span id="categories-heading">Browse by category</span>} description="Jump straight to the kind of event you are looking for." />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(({ label, filter, icon: Icon, text }) => (
            <li key={label}>
              <Link to={`/events?category=${encodeURIComponent(filter)}`} className="card card-hover flex items-center gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-secondary"><Icon size={22} aria-hidden="true" /></span>
                <span className="min-w-0">
                  <span className="block font-heading text-[17px] font-bold">{label}</span>
                  <span className="block text-sm text-ink-soft">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Call to action */}
      <section className="container-page pt-16">
        <div className="rounded-2xl bg-primary px-6 py-12 text-center sm:px-12 sm:py-14">
          <h2 className="mx-auto max-w-xl text-[26px] font-extrabold leading-tight text-white sm:text-3xl">Your Next Great Experience Starts Here.</h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-300">Explore upcoming events and become part of your university community.</p>
          <Link to="/events" className="btn btn-lg mt-7 bg-secondary text-primary-dark hover:bg-[#c8942f]">Discover Events</Link>
        </div>
      </section>
    </>
  )
}
