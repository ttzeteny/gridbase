import { COUNTRIES } from '../../data/countries'
import { CountryFlag } from './CountryFlag'

interface NationalitySelectProps {
  value: string
  onChange: (code: string) => void
  required?: boolean
  id?: string
  className?: string
}

export function NationalitySelect({
  value,
  onChange,
  required,
  id,
  className = '',
}: NationalitySelectProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {value ? (
        <CountryFlag code={value} className="flag-lg shrink-0" />
      ) : (
        <span className="inline-block h-5 w-7 shrink-0 rounded-[1px] border border-gb-border bg-gb-elevated" />
      )}
      <select
        id={id}
        className="input-field"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Select nationality</option>
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  )
}
