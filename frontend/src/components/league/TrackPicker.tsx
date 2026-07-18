import { useMemo, useState } from 'react'
import { searchTracksForPlatform } from '../../data/tracks'

interface TrackPickerProps {
  value: string
  onChange: (trackName: string) => void
  platform?: string
  required?: boolean
}

export function TrackPicker({ value, onChange, platform, required }: TrackPickerProps) {
  const [mode, setMode] = useState<'catalog' | 'custom'>('catalog')
  const [query, setQuery] = useState('')

  const tracks = useMemo(
    () => searchTracksForPlatform(platform, query),
    [platform, query],
  )

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          className={
            mode === 'catalog'
              ? 'rounded-full bg-gb-elevated px-4 py-1.5 font-medium text-gb-paper'
              : 'btn-secondary px-4 py-1.5'
          }
          onClick={() => setMode('catalog')}
        >
          Catalog
        </button>
        <button
          type="button"
          className={
            mode === 'custom'
              ? 'rounded-full bg-gb-elevated px-4 py-1.5 font-medium text-gb-paper'
              : 'btn-secondary px-4 py-1.5'
          }
          onClick={() => setMode('custom')}
        >
          Custom track
        </button>
      </div>

      {mode === 'catalog' ? (
        <>
          <input
            className="input-field"
            placeholder="Search tracks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="input-field"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
          >
            <option value="">Select a track</option>
            {value && !tracks.some((t) => t.name === value) && (
              <option value={value}>{value}</option>
            )}
            {tracks.map((t) => (
              <option key={`${t.name}-${t.location ?? ''}`} value={t.name}>
                {t.name}
                {t.location ? ` · ${t.location}` : ''}
              </option>
            ))}
          </select>
        </>
      ) : (
        <input
          className="input-field"
          placeholder="Custom track name"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
        />
      )}
    </div>
  )
}
