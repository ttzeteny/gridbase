const typeLabels: Record<string, string> = {
  SIMULATOR: 'Simulator',
  KARTING: 'Karting',
  TRACKDAY: 'Track day',
}

const typeStyles: Record<string, string> = {
  SIMULATOR: 'border-gb-accent/30 bg-gb-accent/10 text-red-300',
  KARTING: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  TRACKDAY: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
}

export function LeagueTypeBadge({ type }: { type: string }) {
  const label = typeLabels[type] ?? type
  const style = typeStyles[type] ?? 'border-gb-border bg-gb-surface text-gb-muted'

  return (
    <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  )
}
