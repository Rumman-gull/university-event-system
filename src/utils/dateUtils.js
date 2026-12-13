import { format, parseISO, isBefore, differenceInCalendarDays } from 'date-fns'

// Events use "YYYY-MM-DD" and "HH:mm". These helpers combine them safely.
export function getEventStart(event) {
  return parseISO(`${event.date}T${event.startTime}:00`)
}

export function getEventEnd(event) {
  return parseISO(`${event.date}T${event.endTime}:00`)
}

export function isPastEvent(event, now = new Date()) {
  return isBefore(getEventEnd(event), now)
}

export function formatEventDate(event, pattern = 'EEE, d MMM yyyy') {
  return format(parseISO(event.date), pattern)
}

export function formatTime(time) {
  return format(parseISO(`2000-01-01T${time}:00`), 'h:mm a')
}

export function formatTimeRange(event) {
  return `${formatTime(event.startTime)} – ${formatTime(event.endTime)}`
}

export function formatTimestamp(iso) {
  try {
    return format(parseISO(iso), 'd MMM yyyy, h:mm a')
  } catch {
    return 'Unknown date'
  }
}

export function daysUntil(event, now = new Date()) {
  return differenceInCalendarDays(parseISO(event.date), now)
}
