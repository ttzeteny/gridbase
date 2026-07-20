import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { useAuth } from '../../context/AuthContext'

export function Footer() {
  const { isAuthenticated } = useAuth()

  return (
    <footer className="mt-auto border-t border-gb-border">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center">
        <div>
          <Logo className="opacity-90" />
          <p className="mt-3 max-w-xs text-sm text-gb-stone">
            Race control for leagues, grids, and session results.
          </p>
        </div>
        <div className="flex flex-col items-start gap-4 sm:items-end">
          <div className="flex flex-wrap gap-6 text-sm text-gb-muted">
            <Link to="/leagues" className="transition hover:text-gb-paper">
              Discover
            </Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="transition hover:text-gb-paper">
                  Dashboard
                </Link>
                <Link to="/messages" className="transition hover:text-gb-paper">
                  Messages
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="transition hover:text-gb-paper">
                  Sign up
                </Link>
                <Link to="/login" className="transition hover:text-gb-paper">
                  Log in
                </Link>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-gb-stone">
            <Link to="/privacy" className="transition hover:text-gb-muted">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
