export default function SectionHeader({ eyebrow, title, description, action, as: Heading = 'h2', large = false }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-warning">{eyebrow}</p>}
        <Heading className={`font-heading font-extrabold ${large ? 'text-[28px] leading-tight sm:text-4xl' : 'text-[22px] sm:text-2xl'}`}>{title}</Heading>
        {description && <p className="mt-2 text-[15px] text-ink-soft">{description}</p>}
      </div>
      {action}
    </div>
  )
}
