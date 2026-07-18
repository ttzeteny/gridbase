import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'
import { ProfileMenu } from './ProfileMenu'

export function Navbar() {
  const { isAuthenticated } = useAuth()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-normal transition ${
      isActive ? 'text-gb-paper' : 'text-gb-pearl hover:text-gb-paper'
    }`

  return (
    <header className="bg-transparent">
      <nav className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-5">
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
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <NavLink to="/register" className="btn-primary py-2.5 text-sm">
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
