import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { events } from '../data/events'
import EventImage from '../components/EventImage'
import { CUSTOM_EVENTS_STORAGE_KEY, STORAGE_KEY } from '../utils/storage'

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

describe('registration flow', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    renderAt('/events/event-001/register')
    await user.click(screen.getByRole('button', { name: 'Register' }))
    expect(screen.getByText('Please enter your full name.')).toBeInTheDocument()
    expect(screen.getByText('Please select your department.')).toBeInTheDocument()
  })

  it('registers, blocks duplicates, persists, and cancels', async () => {
    const user = userEvent.setup()
    const { unmount } = renderAt('/events/event-001/register')
    const fill = async () => {
      await user.type(screen.getByLabelText('Full Name'), 'Ayesha Khan')
      await user.type(screen.getByLabelText('Student ID'), 'STU-1001')
      await user.type(screen.getByLabelText('Email Address'), 'ayesha@example.com')
      await user.selectOptions(screen.getByLabelText('Department'), 'Physics')
      await user.click(screen.getByRole('button', { name: 'Register' }))
    }
    await fill()
    expect(await screen.findByText('Registration Successful!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My Registration' })).toHaveAttribute('href', '/registration')
    unmount()

    // Persisted after a "refresh" (new mount)
    const second = renderAt('/events/event-001/register')
    await fill()
    expect((await screen.findAllByText(/already registered/i)).length).toBeGreaterThan(0)
    second.unmount()

    renderAt('/registration')
    expect(screen.getByText('Annual Technology Summit')).toBeInTheDocument()
    const cancelButton = screen.getByRole('button', { name: /cancel registration for annual/i })
    await user.click(cancelButton)
    const dialog = screen.getByRole('alertdialog')
    expect(dialog).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    await user.click(cancelButton)
    const confirmation = screen.getByRole('alertdialog')
    await user.click(within(confirmation).getByRole('button', { name: 'Cancel Registration' }))
    expect(await screen.findByText('No events registered yet.')).toBeInTheDocument()
  })

  it('shows not-found for an invalid event id', () => {
    renderAt('/events/nope')
    expect(screen.getByText('Event not found')).toBeInTheDocument()
  })

  it('searches, filters, sorts, and clears event results', async () => {
    const user = userEvent.setup()
    renderAt('/events')

    await user.type(screen.getByRole('searchbox', { name: 'Search events' }), 'annual technology summit')
    expect(await screen.findByRole('link', { name: 'View details for Annual Technology Summit' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sports' }))
    expect(screen.getByText('No events found.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByText('2 events found')).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Sort events'), 'alphabetical')
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Campus 5K Fun Run',
      'Inter-Department Cricket Cup',
    ])

    await user.type(screen.getByRole('searchbox', { name: 'Search events' }), 'no matching event')
    await user.click(screen.getByRole('button', { name: 'Clear Filters' }))
    expect(screen.getByRole('searchbox', { name: 'Search events' })).toHaveValue('')
    expect(screen.getByLabelText('Sort events')).toHaveValue('soonest')
    expect(screen.getByRole('button', { name: 'All Events' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('12 events found')).toBeInTheDocument()
  })

  it('closes the mobile menu with Escape and after navigation', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')

    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile navigation' })
    await user.click(within(mobileNav).getByRole('link', { name: 'Explore Events' }))
    expect(await screen.findByText('12 events found')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('shows a category fallback when an event image fails', () => {
    render(<EventImage event={events[0]} />)
    fireEvent.error(screen.getByAltText('Annual Technology Summit – Technology event'))
    expect(screen.getByRole('img', { name: 'Annual Technology Summit (image unavailable)' })).toBeInTheDocument()
  })

  it('blocks registration for full and past events', () => {
    const future = new Date(Date.now() + 86400000 * 45)
    const dateValue = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`
    const makeEvent = (id, date) => ({
      id,
      title: id === 'custom-full' ? 'Full Campus Workshop' : 'Past Campus Workshop',
      category: 'Workshop',
      description: 'Learn practical skills in this campus workshop.',
      fullDescription: 'Learn practical skills in this campus workshop.',
      date,
      startTime: '10:00',
      endTime: '11:00',
      venue: 'Main Hall',
      organizer: 'Student Affairs',
      image: '',
      capacity: 1,
      featured: false,
    })
    localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify([
      makeEvent('custom-full', dateValue),
      makeEvent('custom-past', '2000-01-01'),
    ]))
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{
      id: 'existing-registration',
      eventId: 'custom-full',
      fullName: 'Existing Student',
      studentId: 'STU-EXISTING',
      email: 'existing@example.com',
      department: 'Physics',
      registeredAt: new Date().toISOString(),
    }]))

    const fullPage = renderAt('/events/custom-full/register')
    expect(screen.getByText('Event capacity reached.')).toBeInTheDocument()
    fullPage.unmount()

    renderAt('/events/custom-past/register')
    expect(screen.getByText('Registration closed.')).toBeInTheDocument()
  })

  it('displays a warning when browser storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage blocked') })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error('Storage blocked') })

    renderAt('/')
    expect(screen.getByRole('alert').textContent).toContain('Browser storage is unavailable')
  })

  it('creates an event, registers for it, and persists both records', async () => {
    const user = userEvent.setup()
    const date = new Date(Date.now() + 86400000 * 45)
    const dateValue = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const { unmount } = renderAt('/events/new')

    await user.type(screen.getByLabelText('Event Title'), 'Campus Open Day')
    await user.selectOptions(screen.getByLabelText('Category'), 'Academic')
    await user.type(screen.getByLabelText('Short Description'), 'Meet faculty and discover opportunities around campus.')
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: dateValue } })
    fireEvent.change(screen.getByLabelText('Start Time'), { target: { value: '10:00' } })
    fireEvent.change(screen.getByLabelText('End Time'), { target: { value: '11:00' } })
    await user.type(screen.getByLabelText('Venue'), 'Main Hall')
    await user.type(screen.getByLabelText('Organizer'), 'Student Affairs')
    await user.clear(screen.getByLabelText('Registration Capacity'))
    await user.type(screen.getByLabelText('Registration Capacity'), '25')
    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(await screen.findByRole('heading', { name: 'Campus Open Day' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'All events' }))
    expect(await screen.findByRole('link', { name: 'View details for Campus Open Day' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'View details for Campus Open Day' }))
    await user.click(screen.getByRole('link', { name: 'Register Now' }))
    await user.type(screen.getByLabelText('Full Name'), 'Ayesha Khan')
    await user.type(screen.getByLabelText('Student ID'), 'STU-CUSTOM-1')
    await user.type(screen.getByLabelText('Email Address'), 'ayesha@example.com')
    await user.selectOptions(screen.getByLabelText('Department'), 'Physics')
    await user.click(screen.getByRole('button', { name: 'Register' }))
    expect(await screen.findByRole('heading', { name: 'Registration Successful!' })).toBeInTheDocument()
    unmount()

    renderAt('/registration')
    expect(screen.getByText('Campus Open Day')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY))).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /cancel registration for campus open day/i }))
    const dialog = screen.getByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel Registration' }))
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([])
    expect(JSON.parse(localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY))).toHaveLength(1)
  })
})
