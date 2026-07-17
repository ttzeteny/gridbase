interface CountryFlagProps {
  code?: string | null
  className?: string
  title?: string
}

export function CountryFlag({ code, className = '', title }: CountryFlagProps) {
  if (!code || code.length !== 2) return null
  const lower = code.toLowerCase()

  return (
    <span
      className={`fi fi-${lower} ${className}`}
      title={title ?? code.toUpperCase()}
      aria-label={title ?? code.toUpperCase()}
      role="img"
    />
  )
}
