import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'
import { ProfileMenu } from './ProfileMenu'

export function Navbar() {
  const { isAuthenticated } = useAuth()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `font-display text-sm font-semibold uppercase tracking-wider transition ${
      isActive ? 'text-gb-accent' : 'text-gb-muted hover:text-gb-text'
    }`

  return (
    <header className="border-b border-gb-border bg-gb-bg">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />

        <div className="flex items-center gap-6">
          <NavLink to="/leagues" className={linkClass}>
            Discover
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/messages" className={linkClass}>
                Messages
              </NavLink>
              <ProfileMenu />
            </>
          ) : (
            <>
              <NavLink to="/register" className={linkClass}>
                Sign up
              </NavLink>
              <NavLink to="/login" className="btn-primary py-2">
                Log in
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
