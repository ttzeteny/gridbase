import { useState } from 'react'
import { CUSTOM_TYPE_DISCLAIMER, LEAGUE_TYPES } from '../league/leagueConstants'

interface LeagueTypeSelectProps {
  type: string
  customLabel: string
  onTypeChange: (type: string) => void
  onCustomLabelChange: (label: string) => void
}

export function LeagueTypeSelect({
  type,
  customLabel,
  onTypeChange,
  onCustomLabelChange,
}: LeagueTypeSelectProps) {
  const [showInfo, setShowInfo] = useState(false)

  const options =
    type === 'SIMULATOR'
      ? [{ value: 'SIMULATOR', label: 'Simulator (legacy)' }, ...LEAGUE_TYPES]
      : [...LEAGUE_TYPES]

  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 flex items-center gap-2">
          <label className="text-sm text-gb-muted">Type</label>
          {type === 'CUSTOM' && (
            <button
              type="button"
              className="relative inline-flex h-5 w-5 items-center justify-center rounded-full border border-gb-border text-xs font-medium text-gb-muted hover:text-gb-pearl"
              aria-label="Custom type info"
              onClick={() => setShowInfo((v) => !v)}
            >
              i
            </button>
          )}
        </div>
        <select
          className="input-field"
          value={type}
          onChange={(e) => onTypeChange(e.target.value)}
        >
          {options.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        {type === 'CUSTOM' && showInfo && (
          <p className="mt-2 rounded-[14px] bg-gb-elevated px-3 py-2 text-xs text-gb-muted">
            {CUSTOM_TYPE_DISCLAIMER}
          </p>
        )}
      </div>
      {type === 'CUSTOM' && (
        <div>
          <label className="mb-1.5 block text-sm text-gb-muted">Custom label</label>
          <input
            className="input-field"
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
