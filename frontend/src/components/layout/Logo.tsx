import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

interface LogoProps {
  className?: string
  showWordmark?: boolean
}

export function Logo({ className = '', showWordmark = true }: LogoProps) {
  const { isAuthenticated } = useAuth()
  const to = isAuthenticated ? '/dashboard' : '/'

  return (
    <Link to={to} className={`group inline-flex items-center gap-3 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="1" width="30" height="30" rx="6" stroke="#2f2f2f" strokeWidth="1.5" fill="#151515" />
        <path d="M9 16h14M16 9v14" stroke="#2f2f2f" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M9 9h6v6H9zM17 17h6v6h-6z" fill="#fdfdfd" fillOpacity="0.9" />
        <path d="M17 9h6v6h-6zM9 17h6v6H9z" fill="#fdfdfd" fillOpacity="0.35" />
        <circle cx="16" cy="16" r="2" fill="#fdfdfd" />
      </svg>
      {showWordmark && (
        <span className="text-xl font-medium leading-none tracking-tight text-gb-paper">
          GridBase
        </span>
      )}
    </Link>
  )
}
