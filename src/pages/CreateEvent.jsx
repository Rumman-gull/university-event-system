import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { CATEGORIES } from '../data/events'
import { useEvents } from '../hooks/useEvents'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const EMPTY = {
  title: '',
  category: 'Academic',
  description: '',
  fullDescription: '',
  date: '',
  startTime: '',
  endTime: '',
  venue: '',
  organizer: '',
  image: '',
  capacity: '100',
}

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-heading text-sm font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="error-text mt-1.5 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  )
}

export default function CreateEvent() {
  useDocumentTitle('Create Event')
  const { createEvent } = useEvents()
  const navigate = useNavigate()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const setField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
    setFormError('')
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: (event) => setField(name, event.target.value),
    className: 'field-input',
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  const handleSubmit = (event) => {
    event.preventDefault()
    const result = createEvent(values)
    if (!result.ok) {
      setErrors(result.errors)
      setFormError('Please fix the highlighted fields and try again.')
      document.getElementById(Object.keys(result.errors)[0])?.focus()
      return
    }

    if (result.warning) toast.error(result.warning)
    toast.success('Event created successfully!')
    navigate(`/events/${result.event.id}`)
  }

  return (
    <div className="container-page max-w-3xl py-10 md:py-14">
      <h1 className="text-[27px] font-extrabold sm:text-4xl">Create an Event</h1>
      <p className="mt-2 text-ink-soft">Add a campus event and open it for registration in this browser.</p>

      <form onSubmit={handleSubmit} noValidate className="card mt-6 space-y-5 p-5 sm:p-7">
        {formError && <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger">{formError}</p>}

        <Field id="title" label="Event Title" error={errors.title}>
          <input {...inputProps('title')} type="text" maxLength={100} required />
        </Field>
        <Field id="category" label="Category" error={errors.category}>
          <select {...inputProps('category')} required>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </Field>
        <Field id="description" label="Short Description" error={errors.description}>
          <textarea {...inputProps('description')} rows={3} maxLength={280} required />
        </Field>
        <Field id="fullDescription" label="Full Description (optional)" error={errors.fullDescription}>
          <textarea {...inputProps('fullDescription')} rows={5} maxLength={2000} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="date" label="Date" error={errors.date}>
            <input {...inputProps('date')} type="date" required />
          </Field>
          <Field id="startTime" label="Start Time" error={errors.startTime}>
            <input {...inputProps('startTime')} type="time" required />
          </Field>
          <Field id="endTime" label="End Time" error={errors.endTime}>
            <input {...inputProps('endTime')} type="time" required />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="venue" label="Venue" error={errors.venue}>
            <input {...inputProps('venue')} type="text" maxLength={120} required />
          </Field>
          <Field id="organizer" label="Organizer" error={errors.organizer}>
            <input {...inputProps('organizer')} type="text" maxLength={120} required />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="image" label="Image URL (optional, HTTPS)" error={errors.image}>
            <input {...inputProps('image')} type="url" placeholder="https://example.com/event.jpg" />
          </Field>
          <Field id="capacity" label="Registration Capacity" error={errors.capacity}>
            <input {...inputProps('capacity')} type="number" min="1" max="20000" required />
          </Field>
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Link to="/events" className="btn btn-outline">Cancel</Link>
          <button type="submit" className="btn btn-primary btn-lg">Create Event</button>
        </div>
        <p className="text-xs text-muted">Events are saved only in this browser. Anyone using this browser can create events; this prototype has no login or server.</p>
      </form>
    </div>
  )
}
