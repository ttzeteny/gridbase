import { getCountryName } from '../../data/countries'
import { CountryFlag } from './CountryFlag'
import { UserAvatar } from './UserAvatar'

interface DriverIdentityProps {
  name: string
  imageUrl?: string | null
  nationality?: string | null
  size?: 'sm' | 'md' | 'lg'
  meta?: React.ReactNode
  className?: string
}

export function DriverIdentity({
  name,
  imageUrl,
  nationality,
  size = 'sm',
  meta,
  className = '',
}: DriverIdentityProps) {
  const countryName = getCountryName(nationality)

  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <UserAvatar name={name} imageUrl={imageUrl} size={size} />
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-gb-text">{name}</span>
          {nationality && (
            <CountryFlag
              code={nationality}
              title={countryName ?? nationality}
              className="flag-sm shrink-0"
            />
          )}
        </div>
        {(nationality || meta) && (
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gb-muted">
            {nationality && <span>{countryName ?? nationality}</span>}
            {meta}
          </div>
        )}
      </div>
    </div>
  )
}
