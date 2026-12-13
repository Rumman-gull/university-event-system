import { Compass } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-page py-16">
      <EmptyState icon={Compass} title="Page not found" description="The page you are looking for does not exist or has moved." actionLabel="Back to Home" actionTo="/" />
    </div>
  )
}
