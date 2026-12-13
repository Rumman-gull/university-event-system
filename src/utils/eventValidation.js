import { CATEGORIES } from '../data/events'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

function isCalendarDate(value) {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function validateEvent(values, now = new Date()) {
  const errors = {}
  const title = (values.title || '').trim()
  const description = (values.description || '').trim()
  const fullDescription = (values.fullDescription || '').trim()
  const date = values.date || ''
  const startTime = values.startTime || ''
  const endTime = values.endTime || ''
  const image = (values.image || '').trim()

  if (title.length < 3 || title.length > 100) errors.title = 'Enter a title between 3 and 100 characters.'
  if (!CATEGORIES.includes(values.category)) errors.category = 'Select an event category.'
  if (description.length < 20 || description.length > 280) errors.description = 'Enter a short description between 20 and 280 characters.'
  if (fullDescription.length > 2000) errors.fullDescription = 'Keep the full description under 2,000 characters.'
  if (!isCalendarDate(date)) {
    errors.date = 'Enter a valid event date.'
  } else if (TIME_PATTERN.test(startTime) && new Date(`${date}T${startTime}:00`) <= now) {
    errors.date = 'Choose a future date and time.'
  }
  if (!TIME_PATTERN.test(startTime)) errors.startTime = 'Enter a valid start time.'
  if (!TIME_PATTERN.test(endTime)) errors.endTime = 'Enter a valid end time.'
  else if (TIME_PATTERN.test(startTime) && endTime <= startTime) errors.endTime = 'The end time must be after the start time.'
  if ((values.venue || '').trim().length < 2) errors.venue = 'Enter the event venue.'
  if ((values.organizer || '').trim().length < 2) errors.organizer = 'Enter the event organizer.'
  if (image) {
    try {
      if (new URL(image).protocol !== 'https:') errors.image = 'Use a secure HTTPS image URL.'
    } catch {
      errors.image = 'Enter a valid image URL.'
    }
  }

  const capacity = Number(values.capacity)
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20000) {
    errors.capacity = 'Enter a capacity between 1 and 20,000.'
  }
  return errors
}
