import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'
import { ProfileMenu } from './ProfileMenu'

export function Navbar() {
  const { isAuthenticated } = useAuth()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${
      isActive ? 'text-gb-accent' : 'text-gb-muted hover:text-gb-text'
    }`

  return (
    <header className="border-b border-gb-border bg-gb-surface/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5">
        <Logo />

        <div className="flex items-center gap-5">
          <NavLink to="/leagues" className={linkClass}>
            Leagues
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <ProfileMenu />
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link to="/register" className="btn-primary px-3 py-1.5">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
