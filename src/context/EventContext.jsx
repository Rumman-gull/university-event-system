import { createContext, useCallback, useMemo, useState } from 'react'
import { events as sampleEvents } from '../data/events'
import { isStorageAvailable, readCustomEvents, saveCustomEvent } from '../utils/storage'
import { validateEvent } from '../utils/eventValidation'

export const EventContext = createContext(null)

function createEventId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return `custom-${crypto.randomUUID()}`
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function loadInitialState() {
  const { events, error } = readCustomEvents()
  return {
    events,
    error: error || (isStorageAvailable() ? null : 'Browser storage is unavailable. New events will not be kept after you close this tab.'),
  }
}

export function EventProvider({ children }) {
  const [initial] = useState(loadInitialState)
  const [customEvents, setCustomEvents] = useState(initial.events)
  const [storageError, setStorageError] = useState(initial.error)
  const events = useMemo(() => [...sampleEvents, ...customEvents], [customEvents])

  const getEventById = useCallback(
    (id) => events.find((event) => event.id === id),
    [events],
  )

  const createEvent = useCallback((values) => {
    const errors = validateEvent(values)
    if (Object.keys(errors).length > 0) return { ok: false, errors }

    const description = values.description.trim()
    const event = {
      id: createEventId(),
      title: values.title.trim().replace(/\s+/g, ' '),
      category: values.category,
      description,
      fullDescription: values.fullDescription.trim() || description,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      venue: values.venue.trim(),
      organizer: values.organizer.trim(),
      image: values.image.trim(),
      capacity: Number(values.capacity),
      featured: false,
    }

    const saved = saveCustomEvent(event)
    setCustomEvents((current) => [...current, event])
    if (!saved) {
      const warning = 'The event was added for this session but could not be saved to this browser.'
      setStorageError(warning)
      return { ok: true, event, warning }
    }
    return { ok: true, event }
  }, [])

  const value = useMemo(
    () => ({
      events,
      customEvents,
      createEvent,
      getEventById,
      storageError,
      dismissStorageError: () => setStorageError(null),
    }),
    [events, customEvents, createEvent, getEventById, storageError],
  )

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>
}
