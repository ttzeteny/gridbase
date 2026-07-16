import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { UserAvatar } from '../ui/UserAvatar'

export function ProfileMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  if (!user) return null

  function handleLogout() {
    setOpen(false)
    logout()
  }

  function handleProfile() {
    setOpen(false)
    navigate('/profile')
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-full transition hover:ring-2 hover:ring-gb-accent/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-gb-accent/50"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <UserAvatar name={user.username} size="sm" />
      </button>

      <div
        role="menu"
        className={`absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-lg border border-gb-border bg-gb-surface py-1 shadow-xl shadow-black/40 transition-all duration-200 ${
          open
            ? 'pointer-events-auto scale-100 opacity-100'
            : 'pointer-events-none scale-95 opacity-0'
        }`}
      >
        <button
          type="button"
          role="menuitem"
          onClick={handleProfile}
          className="flex w-full px-4 py-2.5 text-left text-sm text-gb-text transition hover:bg-gb-border/40"
        >
          Profile
        </button>
        <button
          type="button"
          role="menuitem"
          onClick={handleLogout}
          className="flex w-full px-4 py-2.5 text-left text-sm text-gb-muted transition hover:bg-gb-border/40 hover:text-gb-text"
        >
          Log out
        </button>
      </div>
    </div>
  )
}
