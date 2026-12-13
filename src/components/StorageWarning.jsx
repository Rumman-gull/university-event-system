import { TriangleAlert, X } from 'lucide-react'
import { useRegistrations } from '../hooks/useRegistrations'
import { useEvents } from '../hooks/useEvents'

export default function StorageWarning() {
  const { storageError: registrationError, dismissStorageError: dismissRegistrationError } = useRegistrations()
  const { storageError: eventError, dismissStorageError: dismissEventError } = useEvents()
  const errors = [registrationError, eventError].filter(Boolean)
  if (errors.length === 0) return null

  const dismiss = () => {
    dismissRegistrationError()
    dismissEventError()
  }

  return (
    <div role="alert" className="border-b border-warning/30 bg-amber-50">
      <div className="container-page flex items-start gap-3 py-3 text-sm text-amber-900">
        <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p className="flex-1">{errors.join(' ')}</p>
        <button type="button" onClick={dismiss} aria-label="Dismiss warning" className="rounded p-1 hover:bg-amber-100">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
