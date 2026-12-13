import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { CheckCircle2, Lock, SearchX } from 'lucide-react'
import { formatEventDate, formatTimeRange, isPastEvent } from '../utils/dateUtils'
import { DEPARTMENTS, validateField, validateForm } from '../utils/validation'
import { useRegistrations } from '../hooks/useRegistrations'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEvents } from '../hooks/useEvents'
import EmptyState from '../components/EmptyState'

const EMPTY = { fullName: '', studentId: '', email: '', department: '' }

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-heading text-sm font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="error-text mt-1.5 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  )
}

export default function EventRegistration() {
  const { id } = useParams()
  const { getEventById } = useEvents()
  const event = getEventById(id)
  const { addRegistration, getEventRegistrations } = useRegistrations()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [done, setDone] = useState(false)
  useDocumentTitle(event ? `Register: ${event.title}` : 'Event not found')

  if (!event) {
    return (
      <div className="container-page py-16">
        <EmptyState icon={SearchX} title="Event not found" description="We could not find the event you want to register for." actionLabel="Back to Events" actionTo="/events" />
      </div>
    )
  }

  if (done) {
    return (
      <div className="container-page max-w-xl py-16">
        <div className="card p-8 text-center" role="status">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success"><CheckCircle2 size={30} aria-hidden="true" /></span>
          <h1 className="mt-5 text-2xl font-extrabold">Registration Successful!</h1>
          <p className="mt-2 text-ink-soft">You&rsquo;re successfully registered for {event.title}.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/dashboard" className="btn btn-primary">View My Registrations</Link>
            <Link to="/events" className="btn btn-outline">Explore More Events</Link>
          </div>
        </div>
      </div>
    )
  }

  const closed = isPastEvent(event)
  const full = getEventRegistrations(event.id).length >= event.capacity
  if (closed || full) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Lock}
          title={closed ? 'Registration closed.' : 'Event capacity reached.'}
          description={closed ? 'This event has already taken place, so registration is no longer available.' : 'All sample seats for this event are taken. Try another event.'}
          actionLabel="Explore Events"
          actionTo="/events"
        />
      </div>
    )
  }

  const setField = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setFormError('')
    // Clear an existing error as soon as the input becomes valid.
    if (errors[name] && !validateField(name, value)) {
      setErrors((e) => { const next = { ...e }; delete next[name]; return next })
    }
  }

  const checkField = (name) => {
    const message = validateField(name, values[name])
    setErrors((e) => {
      const next = { ...e }
      if (message) next[name] = message
      else delete next[name]
      return next
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (submitting) return
    const found = validateForm(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setFormError('Please fix the highlighted fields and try again.')
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }

    setSubmitting(true)
    try {
      const result = addRegistration(event.id, values)
      if (!result.ok) {
        setFormError(result.message)
        toast.error(result.message)
        return
      }
      if (result.warning) toast.error(result.warning)
      toast.success('Registration successful!')
      setDone(true)
    } catch {
      const message = 'Something went wrong while saving your registration. Please try again.'
      setFormError(message)
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: (e) => setField(name, e.target.value),
    onBlur: () => checkField(name),
    className: 'field-input',
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    required: true,
  })

  return (
    <div className="container-page max-w-2xl py-10 md:py-14">
      <h1 className="text-[27px] font-extrabold sm:text-4xl">Register for Event</h1>
      <div className="card mt-5 flex flex-wrap items-center justify-between gap-2 px-5 py-4">
        <p className="font-heading text-base font-bold">{event.title}</p>
        <p className="text-sm text-ink-soft">{formatEventDate(event)} &middot; {formatTimeRange(event)}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card mt-6 space-y-5 p-5 sm:p-7">
        {formError && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">{formError}</p>}

        <Field id="fullName" label="Full Name" error={errors.fullName}>
          <input {...inputProps('fullName')} type="text" autoComplete="name" placeholder="Enter your full name" maxLength={120} />
        </Field>
        <Field id="studentId" label="Student ID" error={errors.studentId}>
          <input {...inputProps('studentId')} type="text" autoComplete="off" placeholder="Enter your student ID" maxLength={60} />
        </Field>
        <Field id="email" label="Email Address" error={errors.email}>
          <input {...inputProps('email')} type="email" autoComplete="email" placeholder="student@example.com" maxLength={300} />
        </Field>
        <Field id="department" label="Department" error={errors.department}>
          <select {...inputProps('department')}>
            <option value="">Select your department</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </Field>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link to={`/events/${event.id}`} className="btn btn-outline">Back to event</Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>{submitting ? 'Registering...' : 'Register'}</button>
        </div>
        <p className="text-xs text-muted">Your details are stored only in this browser. This is an academic prototype, not an official registration system.</p>
      </form>
    </div>
  )
}
