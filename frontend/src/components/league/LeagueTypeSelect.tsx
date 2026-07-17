import { useState } from 'react'
import { CUSTOM_TYPE_DISCLAIMER, LEAGUE_TYPES } from '../league/leagueConstants'

interface LeagueTypeSelectProps {
  type: string
  customLabel: string
  onTypeChange: (type: string) => void
  onCustomLabelChange: (label: string) => void
  /** Light form (create page on paper) vs dark (app cards). */
  variant?: 'dark' | 'light'
}

export function LeagueTypeSelect({
  type,
  customLabel,
  onTypeChange,
  onCustomLabelChange,
  variant = 'dark',
}: LeagueTypeSelectProps) {
  const [showInfo, setShowInfo] = useState(false)
  const selectClass =
    variant === 'light'
      ? 'w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent'
      : 'input-field'
  const labelClass =
    variant === 'light' ? 'mb-1.5 block text-sm text-gb-ink/60' : 'mb-1.5 block text-sm text-gb-muted'
  const infoClass =
    variant === 'light' ? 'text-gb-ink/50 hover:text-gb-ink' : 'text-gb-muted hover:text-gb-accent'
  const tipClass =
    variant === 'light'
      ? 'mt-2 rounded-sm border border-gb-ink/15 bg-gb-ink/5 px-3 py-2 text-xs text-gb-ink/70'
      : 'mt-2 rounded-sm border border-gb-border bg-gb-elevated px-3 py-2 text-xs text-gb-muted'

  const options =
    type === 'SIMULATOR'
      ? [{ value: 'SIMULATOR', label: 'Simulator (legacy)' }, ...LEAGUE_TYPES]
      : [...LEAGUE_TYPES]

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 flex items-center gap-2">
          <label className={labelClass.replace('mb-1.5 block ', '')}>Type</label>
          {type === 'CUSTOM' && (
            <button
              type="button"
              className={`relative inline-flex h-5 w-5 items-center justify-center rounded-full border text-xs font-semibold ${infoClass} ${
                variant === 'light' ? 'border-gb-ink/30' : 'border-gb-border'
              }`}
              aria-label="Custom type info"
              onClick={() => setShowInfo((v) => !v)}
            >
              i
            </button>
          )}
        </div>
        <select
          className={selectClass}
          value={type}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          {options.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {type === 'CUSTOM' && showInfo && <p className={tipClass}>{CUSTOM_TYPE_DISCLAIMER}</p>}
      </div>
      {type === 'CUSTOM' && (
        <div>
          <label className={labelClass}>Custom label</label>
          <input
            className={selectClass}
            value={customLabel}
            onChange={(e) => onCustomLabelChange(e.target.value)}
            placeholder="e.g. Dirt Rally 2.0"
            required
          />
        </div>
      )}
    </div>
  )
}
