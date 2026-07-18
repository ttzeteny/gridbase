interface SectionHeaderProps {
  label?: string
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function SectionHeader({
  label,
  title,
  description,
  action,
  className = '',
}: SectionHeaderProps) {
  return (
    <div
      className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${className}`.trim()}
    >
      <div>
        {label && <p className="section-label mb-2">{label}</p>}
        <h2 className="text-[30px] font-medium leading-[1.25] tracking-[-0.01em] text-gb-paper sm:text-[36px] sm:leading-[1.13]">
          {title}
        </h2>
        {description && (
          <p className="mt-2 max-w-xl text-base leading-relaxed text-gb-muted">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
