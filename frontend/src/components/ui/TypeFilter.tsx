import { DISCOVER_TYPE_FILTERS } from '../league/leagueConstants'

interface TypeFilterProps {
  value: string
  onChange: (value: string) => void
}

export function TypeFilter({ value, onChange }: TypeFilterProps) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-gb-border pb-px">
      {DISCOVER_TYPE_FILTERS.map((t) => {
        const active = value === t.value
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange(t.value)}
            className={`relative pb-3 font-display text-sm font-semibold uppercase tracking-wider transition ${
              active ? 'text-gb-accent' : 'text-gb-muted hover:text-gb-text'
            }`}
          >
            {t.label}
            {active && (
              <span className="absolute inset-x-0 -bottom-px h-0.5 bg-gb-accent" />
            )}
          </button>
        )
      })}
    </div>
  )
}
