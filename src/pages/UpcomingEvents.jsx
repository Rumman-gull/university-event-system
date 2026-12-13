import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { useEvents } from '../hooks/useEvents'
import { getEventStart, isPastEvent } from '../utils/dateUtils'
import EventCard from '../components/EventCard'
import SearchBar from '../components/SearchBar'
import CategoryFilter, { FILTER_OPTIONS } from '../components/CategoryFilter'
import SectionHeader from '../components/SectionHeader'
import EmptyState from '../components/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const SORTS = {
  soonest: 'Soonest First',
  latest: 'Latest First',
  alphabetical: 'Alphabetical',
}

const normalize = (text) => text.toLowerCase().replace(/\s+/g, ' ').trim()

export default function UpcomingEvents() {
  useDocumentTitle('Explore Events')
  const { events } = useEvents()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('soonest')

  // The category lives in the URL so Home page category cards can link here.
  const requested = searchParams.get('category')
  const category = FILTER_OPTIONS.includes(requested) && requested !== 'All Events' ? requested : 'All Events'

  const setCategory = (value) => {
    if (value === 'All Events') setSearchParams({}, { replace: true })
    else setSearchParams({ category: value }, { replace: true })
  }

  const results = useMemo(() => {
    const term = normalize(query)
    const list = events.filter((event) => {
      if (isPastEvent(event)) return false
      if (category !== 'All Events' && event.category !== category) return false
      if (!term) return true
      return normalize(`${event.title} ${event.description}`).includes(term)
    })
    const sorted = [...list]
    if (sort === 'alphabetical') sorted.sort((a, b) => a.title.localeCompare(b.title))
    else sorted.sort((a, b) => getEventStart(a) - getEventStart(b))
    if (sort === 'latest') sorted.reverse()
    return sorted
  }, [events, query, category, sort])

  const clearFilters = () => {
    setQuery('')
    setSort('soonest')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="container-page py-10 md:py-14">
      <SectionHeader
        as="h1"
        large
        eyebrow="Campus calendar"
        title="Explore University Events"
        description="Find opportunities to learn, compete, connect, and experience more."
        action={<Link to="/events/new" className="btn btn-primary">Create Event</Link>}
      />

      <div className="mt-8 space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <SearchBar value={query} onChange={setQuery} />
          <div>
            <label htmlFor="sort" className="sr-only">Sort events</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field-input">
              {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
        <CategoryFilter value={category} onChange={setCategory} />
      </div>

      <p className="mt-6 text-sm text-ink-soft" role="status" aria-live="polite">
        {results.length} {results.length === 1 ? 'event' : 'events'} found
      </p>

      <div className="mt-4">
        {results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No events found."
            description="Try changing your search or selecting another category."
            actionLabel="Clear Filters"
            onAction={clearFilters}
          />
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((event) => <li key={event.id}><EventCard event={event} /></li>)}
          </ul>
        )}
      </div>
    </div>
  )
}
