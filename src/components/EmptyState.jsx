import { Link } from 'react-router-dom'

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center" role="status">
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-primary">
          <Icon size={24} aria-hidden="true" />
        </span>
      )}
      <h2 className="text-xl font-bold">{title}</h2>
      {description && <p className="mt-2 max-w-md text-ink-soft">{description}</p>}
      {actionLabel && actionTo && <Link to={actionTo} className="btn btn-primary mt-6">{actionLabel}</Link>}
      {actionLabel && onAction && <button type="button" onClick={onAction} className="btn btn-primary mt-6">{actionLabel}</button>}
    </div>
  )
}
