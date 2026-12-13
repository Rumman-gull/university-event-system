import { useContext } from 'react'
import { RegistrationContext } from '../context/RegistrationContext'

export function useRegistrations() {
  const context = useContext(RegistrationContext)
  if (!context) throw new Error('useRegistrations must be used inside <RegistrationProvider>')
  return context
}
