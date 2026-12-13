import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { events } from '../data/events'
import { validateForm, validateField } from '../utils/validation'
import { validateEvent } from '../utils/eventValidation'
import {
  getRegistrations, getRegistrationsByEvent, isStorageAvailable, isStudentRegistered,
  readCustomEvents, readRegistrations, removeRegistration, saveCustomEvent,
  saveRegistration, STORAGE_KEY, CUSTOM_EVENTS_STORAGE_KEY,
} from '../utils/storage'

describe('event data', () => {
  it('has 12+ events with unique ids and valid fields', () => {
    expect(events.length).toBeGreaterThanOrEqual(12)
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length)
    for (const e of events) {
      expect(e.title.trim()).not.toBe('')
      expect(['Academic', 'Technology', 'Sports', 'Cultural', 'Workshop', 'Society']).toContain(e.category)
      expect(e.description.trim()).not.toBe('')
      expect(e.fullDescription.trim()).not.toBe('')
      expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(e.startTime).toMatch(/^\d{2}:\d{2}$/)
      expect(e.endTime).toMatch(/^\d{2}:\d{2}$/)
      expect(e.venue.trim()).not.toBe('')
      expect(e.organizer.trim()).not.toBe('')
      expect(Number.isInteger(e.capacity) && e.capacity > 0).toBe(true)
      expect(typeof e.featured).toBe('boolean')
      expect(e.image).toMatch(/^https:\/\//)
    }
  })
})

describe('validation', () => {
  it('rejects an empty form', () => {
    expect(Object.keys(validateForm({}))).toHaveLength(4)
  })
  it('rejects numeric-only names and bad emails', () => {
    expect(validateField('fullName', '12345')).not.toBe('')
    expect(validateField('email', 'not-an-email')).not.toBe('')
    expect(validateField('email', 'a@b.co')).toBe('')
  })
  it('accepts a valid form', () => {
    const ok = { fullName: 'Ayesha Khan', studentId: 'STU-1001', email: 'a@b.com', department: 'Physics' }
    expect(validateForm(ok)).toEqual({})
  })
  it('accepts future events and rejects an end time before the start time', () => {
    const date = new Date(Date.now() + 86400000 * 2)
    const values = {
      title: 'Campus Open Day',
      category: 'Academic',
      description: 'Meet faculty and discover opportunities around campus.',
      fullDescription: '',
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      startTime: '10:00',
      endTime: '11:00',
      venue: 'Main Hall',
      organizer: 'Student Affairs',
      image: '',
      capacity: '25',
    }
    expect(validateEvent(values)).toEqual({})
    expect(validateEvent({ ...values, endTime: '09:00' }).endTime).toMatch(/after/)
  })
})

describe('storage', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.restoreAllMocks())
  const reg = { id: 'r1', eventId: 'event-001', fullName: 'A B C', studentId: 'STU-1', email: 'a@b.com', department: 'Physics', registeredAt: new Date().toISOString() }
  const customEvent = {
    id: 'custom-test',
    title: 'Campus Open Day',
    category: 'Academic',
    description: 'Meet faculty and discover opportunities around campus.',
    fullDescription: 'Meet faculty and discover opportunities around campus.',
    date: '2099-01-01',
    startTime: '10:00',
    endTime: '11:00',
    venue: 'Main Hall',
    organizer: 'Student Affairs',
    image: '',
    capacity: 25,
    featured: false,
  }

  it('saves, finds, and removes registrations', () => {
    expect(saveRegistration(reg)).toBe(true)
    expect(getRegistrations()).toHaveLength(1)
    expect(getRegistrationsByEvent('event-001')).toEqual([reg])
    expect(isStudentRegistered('event-001', ' stu-1 ')).toBe(true)
    removeRegistration('r1')
    expect(getRegistrations()).toHaveLength(0)
  })
  it('survives malformed JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{oops')
    expect(getRegistrations()).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
  it('resets saved data that is valid JSON but not a registration list', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: 'r1' }))
    expect(getRegistrations()).toEqual([])
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })
  it('drops invalid items', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([reg, { id: 1 }, null]))
    expect(getRegistrations()).toHaveLength(1)
  })
  it('saves and reloads valid custom events', () => {
    expect(saveCustomEvent(customEvent)).toBe(true)
    expect(readCustomEvents().events).toEqual([customEvent])
  })
  it('resets malformed custom-event data', () => {
    localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, '{oops')
    expect(readCustomEvents().events).toEqual([])
    expect(localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY)).toBeNull()
  })
  it('handles unavailable browser storage without throwing', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage blocked') })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => { throw new Error('Storage blocked') })

    expect(isStorageAvailable()).toBe(false)
    expect(readRegistrations()).toMatchObject({
      registrations: [],
      error: expect.stringContaining('Browser storage is unavailable'),
    })
    expect(readCustomEvents()).toMatchObject({
      events: [],
      error: expect.stringContaining('Browser storage is unavailable'),
    })
  })
})
