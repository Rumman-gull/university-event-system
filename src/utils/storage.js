import { CATEGORIES } from '../data/events'

// All localStorage access lives here so the rest of the app never touches it directly.
export const STORAGE_KEY = 'university_event_registrations'
export const CUSTOM_EVENTS_STORAGE_KEY = 'university_custom_events'

const REQUIRED_KEYS = ['id', 'eventId', 'fullName', 'studentId', 'email', 'department', 'registeredAt']

export function normalizeStudentId(studentId) {
  return String(studentId || '').trim().toLowerCase()
}

function isValidRegistration(item) {
  return (
    item && typeof item === 'object' &&
    REQUIRED_KEYS.every((key) => typeof item[key] === 'string' && item[key].length > 0)
  )
}

function isValidEvent(item) {
  if (
    !item || typeof item !== 'object' ||
    !['id', 'title', 'category', 'description', 'fullDescription', 'date', 'startTime', 'endTime', 'venue', 'organizer']
      .every((key) => typeof item[key] === 'string' && item[key].trim().length > 0) ||
    typeof item.image !== 'string' ||
    typeof item.featured !== 'boolean' ||
    !Number.isInteger(item.capacity) ||
    item.capacity < 1 ||
    !CATEGORIES.includes(item.category) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(item.date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.startTime) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.endTime) ||
    item.endTime <= item.startTime
  ) return false

  const [year, month, day] = item.date.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function isStorageAvailable() {
  try {
    const testKey = '__storage_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

function resetUnreadableRegistrations() {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
    return { registrations: [], error: 'Saved registrations were unreadable and have been reset.' }
  } catch {
    return { registrations: [], error: 'Saved registrations were unreadable and could not be cleared.' }
  }
}

// Returns { registrations, error }. Never throws.
export function readRegistrations() {
  let raw
  try {
    raw = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return { registrations: [], error: 'Browser storage is unavailable or saved data is damaged. Registrations will not be kept after you close this tab.' }
  }
  if (!raw) return { registrations: [], error: null }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return resetUnreadableRegistrations()
  }
  if (!Array.isArray(parsed)) return resetUnreadableRegistrations()
  return { registrations: parsed.filter(isValidRegistration), error: null }
}

function resetUnreadableEvents() {
  try {
    window.localStorage.removeItem(CUSTOM_EVENTS_STORAGE_KEY)
    return { events: [], error: 'Saved events were unreadable and have been reset.' }
  } catch {
    return { events: [], error: 'Saved events were unreadable and could not be cleared.' }
  }
}

export function readCustomEvents() {
  let raw
  try {
    raw = window.localStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY)
  } catch {
    return { events: [], error: 'Browser storage is unavailable. New events will not be kept after you close this tab.' }
  }
  if (!raw) return { events: [], error: null }

  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return resetUnreadableEvents()
  }
  if (!Array.isArray(parsed)) return resetUnreadableEvents()
  return { events: parsed.filter(isValidEvent), error: null }
}

function writeRegistrations(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

function writeCustomEvents(list) {
  try {
    window.localStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

export function getRegistrations() {
  return readRegistrations().registrations
}

export function getRegistrationsByEvent(eventId) {
  return getRegistrations().filter((r) => r.eventId === eventId)
}

export function isStudentRegistered(eventId, studentId) {
  const id = normalizeStudentId(studentId)
  return getRegistrations().some((r) => r.eventId === eventId && normalizeStudentId(r.studentId) === id)
}

// Returns true when saved. Callers decide how to show a failure.
export function saveRegistration(registration) {
  const current = getRegistrations()
  return writeRegistrations([...current, registration])
}

export function saveCustomEvent(event) {
  const current = readCustomEvents().events
  return writeCustomEvents([...current, event])
}

export function removeRegistration(registrationId) {
  const current = getRegistrations()
  return writeRegistrations(current.filter((r) => r.id !== registrationId))
}

export function createRegistrationId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `registration-${crypto.randomUUID()}`
  return `registration-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
