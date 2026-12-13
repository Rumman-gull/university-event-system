import { createContext, useCallback, useMemo, useState } from 'react'
import { isPastEvent } from '../utils/dateUtils'
import { useEvents } from '../hooks/useEvents'
import {
  createRegistrationId, isStorageAvailable, normalizeStudentId,
  readRegistrations, removeRegistration, saveRegistration,
} from '../utils/storage'
import { normalizeValues } from '../utils/validation'

export const RegistrationContext = createContext(null)

// Reads storage once, when the provider first renders.
function loadInitialState() {
  const { registrations, error } = readRegistrations()
  return { registrations, error: error || (isStorageAvailable() ? null : 'Browser storage is unavailable. Registrations will not be kept after you close this tab.') }
}

export function RegistrationProvider({ children }) {
  const { getEventById } = useEvents()
  const [initial] = useState(loadInitialState)
  const [registrations, setRegistrations] = useState(initial.registrations)
  const [storageError, setStorageError] = useState(initial.error)
  const loading = false // data is read synchronously from localStorage

  const getEventRegistrations = useCallback(
    (eventId) => registrations.filter((r) => r.eventId === eventId),
    [registrations],
  )

  const isRegistered = useCallback(
    (eventId, studentId) => {
      const id = normalizeStudentId(studentId)
      return registrations.some((r) => r.eventId === eventId && normalizeStudentId(r.studentId) === id)
    },
    [registrations],
  )

  // True when this browser holds at least one registration for the event.
  const hasRegistrationForEvent = useCallback(
    (eventId) => registrations.some((r) => r.eventId === eventId),
    [registrations],
  )

  // Returns { ok: true, registration } or { ok: false, code, message }.
  const addRegistration = useCallback(
    (eventId, formValues) => {
      const event = getEventById(eventId)
      if (!event) return { ok: false, code: 'not-found', message: 'This event could not be found.' }
      if (isPastEvent(event)) return { ok: false, code: 'closed', message: 'Registration for this event has closed.' }
      if (isRegistered(eventId, formValues.studentId)) {
        return { ok: false, code: 'duplicate', message: 'This student ID is already registered for this event.' }
      }
      if (getEventRegistrations(eventId).length >= event.capacity) {
        return { ok: false, code: 'full', message: 'This event has reached its capacity.' }
      }

      const clean = normalizeValues(formValues)
      const registration = {
        id: createRegistrationId(),
        eventId,
        ...clean,
        registeredAt: new Date().toISOString(),
      }

      const saved = saveRegistration(registration)
      // Keep the app working in memory even if storage fails, but tell the user.
      setRegistrations((current) => [...current, registration])
      if (!saved) {
        setStorageError('Your registration could not be saved to this browser and will be lost when you close the tab.')
        return { ok: true, registration, warning: 'Registered, but it could not be saved to this browser.' }
      }
      return { ok: true, registration }
    },
    [getEventById, getEventRegistrations, isRegistered],
  )

  const cancelRegistration = useCallback((registrationId) => {
    const removed = removeRegistration(registrationId)
    setRegistrations((current) => current.filter((r) => r.id !== registrationId))
    if (!removed) {
      setStorageError('Browser storage could not be updated. The cancellation may not persist after a refresh.')
      return { ok: false, message: 'Cancelled for now, but browser storage could not be updated.' }
    }
    return { ok: true }
  }, [])

  const value = useMemo(
    () => ({
      registrations, addRegistration, cancelRegistration, isRegistered,
      hasRegistrationForEvent, getEventRegistrations, loading, storageError,
      dismissStorageError: () => setStorageError(null),
    }),
    [registrations, addRegistration, cancelRegistration, isRegistered, hasRegistrationForEvent, getEventRegistrations, storageError],
  )

  return <RegistrationContext.Provider value={value}>{children}</RegistrationContext.Provider>
}
