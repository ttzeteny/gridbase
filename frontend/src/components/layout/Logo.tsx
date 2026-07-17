import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

interface LogoProps {
  className?: string
  showWordmark?: boolean
  ink?: boolean
}

export function Logo({ className = '', showWordmark = true, ink = false }: LogoProps) {
  const { isAuthenticated } = useAuth()
  const to = isAuthenticated ? '/dashboard' : '/'
  const mark = ink ? 'text-gb-ink' : 'text-gb-text'
  const muted = ink ? 'text-gb-ink/50' : 'text-gb-muted'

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
        <rect x="1" y="1" width="30" height="30" rx="2" stroke="#2e2e36" strokeWidth="1.5" fill="#1a1a1e" />
        <path d="M9 16h14M16 9v14" stroke="#2e2e36" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M9 9h6v6H9zM17 17h6v6h-6z" fill="#e8a317" />
        <path d="M17 9h6v6h-6zM9 17h6v6H9z" fill="#f2efe8" fillOpacity="0.9" />
        <circle cx="16" cy="16" r="2" fill="#e8a317" />
      </svg>
      {showWordmark && (
        <span className="font-display text-2xl font-bold uppercase leading-none tracking-wide">
          <span className={muted}>Grid</span>
          <span className={mark}>Base</span>
        </span>
      )}
    </Link>
  )
}
