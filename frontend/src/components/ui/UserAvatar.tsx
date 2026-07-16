interface UserAvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeClasses = {
  sm: 'h-8 w-8 text-sm',
  md: 'h-10 w-10 text-base',
  lg: 'h-20 w-20 text-3xl',
}

export function UserAvatar({ name, size = 'sm', className = '' }: UserAvatarProps) {
  const initial = (name.trim()[0] ?? '?').toUpperCase()

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-gb-accent/40 bg-gb-accent/15 font-semibold uppercase text-gb-accent ${sizeClasses[size]} ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  )
}
