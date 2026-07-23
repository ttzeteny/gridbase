import { useCallback, useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUnreadCount } from '../../services/messageService'
import { Logo } from './Logo'
import { ProfileMenu } from './ProfileMenu'

export function Navbar() {
  const { isAuthenticated } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  const refreshUnread = useCallback(() => {
    if (!isAuthenticated) {
      setUnreadCount(0)
      return
    }
    getUnreadCount()
      .then(setUnreadCount)
      .catch(() => {
        /* ignore transient poll failures */
      })
  }, [isAuthenticated])

  useEffect(() => {
    refreshUnread()
    if (!isAuthenticated) return

    const intervalId = window.setInterval(refreshUnread, 30_000)

    function onFocus() {
      refreshUnread()
    }
    function onVisibility() {
      if (document.visibilityState === 'visible') refreshUnread()
    }
    function onMessagesChanged() {
      refreshUnread()
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('messages-changed', onMessagesChanged)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('messages-changed', onMessagesChanged)
    }
  }, [isAuthenticated, refreshUnread])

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
                <span className="inline-flex items-center gap-1.5">
                  Messages
                  {unreadCount > 0 && (
                    <span
                      className="inline-block h-2 w-2 rounded-full bg-gb-signal"
                      aria-label="Unread messages"
                    />
                  )}
                </span>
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
