import { Link } from 'react-router-dom'

interface LogoProps {
  className?: string
  showWordmark?: boolean
}

export function Logo({ className = '', showWordmark = true }: LogoProps) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-3 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="7"
          stroke="#3f3f46"
          strokeWidth="1.5"
          fill="#18181b"
        />
        <path
          d="M9 16h14M16 9v14"
          stroke="#52525b"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M9 9h6v6H9zM17 17h6v6h-6z"
          fill="#dc2626"
          className="transition-colors duration-300 group-hover:fill-[#ef4444]"
        />
        <path
          d="M17 9h6v6h-6zM9 17h6v6H9z"
          fill="#f4f4f5"
          fillOpacity="0.9"
        />
        <circle cx="16" cy="16" r="2" fill="#dc2626" />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-gb-muted">
            Grid
          </span>
          <span className="text-lg font-bold tracking-tight text-gb-text">
            Base
          </span>
        </span>
      )}
    </Link>
  )
}
