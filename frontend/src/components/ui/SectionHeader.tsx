interface SectionHeaderProps {
  label?: string
  title: string
  description?: string
  action?: React.ReactNode
}

export function SectionHeader({ label, title, description, action }: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {label && <p className="section-label mb-2">{label}</p>}
        <h2 className="font-display text-3xl font-semibold uppercase tracking-wide text-gb-text sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-gb-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
