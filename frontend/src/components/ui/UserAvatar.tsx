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

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        className={`inline-block shrink-0 rounded-sm border border-gb-border object-cover ${sizeClasses[size]} ${className}`}
      />
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-sm border border-gb-border bg-gb-elevated font-display font-semibold uppercase text-gb-accent ${sizeClasses[size]} ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  )
}
