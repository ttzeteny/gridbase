import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-gb-border">
      <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 px-5 py-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-2">
          <Logo className="opacity-80" />
          <p className="text-sm text-gb-muted">
            Groups for sim racing, karting, and track days.
          </p>
        </div>
        <div className="flex gap-5 text-sm text-gb-muted">
          <Link to="/leagues" className="transition hover:text-gb-text">
            Leagues
          </Link>
          <Link to="/register" className="transition hover:text-gb-text">
            Sign up
          </Link>
          <Link to="/login" className="transition hover:text-gb-text">
            Log in
          </Link>
        </div>
      </div>
    </footer>
  )
}
