import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { useAuth } from '../../context/AuthContext'

export function Footer() {
  const { isAuthenticated } = useAuth()

  return (
    <footer className="mt-auto border-t border-gb-border">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-5 py-8 sm:flex-row sm:items-center">
        <div>
          <Logo className="opacity-90" />
          <p className="mt-3 max-w-xs text-sm text-gb-muted">
            Race control for leagues, grids, and session results.
          </p>
        </div>
        <div className="flex flex-wrap gap-6 font-display text-sm font-semibold uppercase tracking-wider text-gb-muted">
          <Link to="/leagues" className="transition hover:text-gb-accent">
            Discover
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="transition hover:text-gb-accent">
                Dashboard
              </Link>
              <Link to="/messages" className="transition hover:text-gb-accent">
                Messages
              </Link>
            </>
          ) : (
            <>
              <Link to="/register" className="transition hover:text-gb-accent">
                Sign up
              </Link>
              <Link to="/login" className="transition hover:text-gb-accent">
                Log in
              </Link>
            </>
          )}
        </div>
      </div>
    </footer>
  )
}
