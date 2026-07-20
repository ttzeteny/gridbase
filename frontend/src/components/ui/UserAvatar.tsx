import { assetUrl } from '../../utils/apiBase'

interface UserAvatarProps {
  name: string
  imageUrl?: string | null
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-20 w-20 text-3xl',
}

export function UserAvatar({ name, imageUrl, size = 'sm', className = '' }: UserAvatarProps) {
  const initial = (name.trim()[0] ?? '?').toUpperCase()

  const resolvedUrl = assetUrl(imageUrl)

  if (resolvedUrl) {
    return (
      <img
        src={resolvedUrl}
        alt=""
        className={`inline-block shrink-0 rounded-full object-cover ${sizeClasses[size]} ${className}`}
      />
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gb-elevated font-medium text-gb-pearl ${sizeClasses[size]} ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  )
}
