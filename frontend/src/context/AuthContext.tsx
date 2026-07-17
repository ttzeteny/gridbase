import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import * as authService from '../services/authService'
import {
  clearAuth,
  getStoredUser,
  getToken,
  setStoredUser,
  type StoredUser,
} from '../utils/tokenStorage'

interface AuthContextValue {
  user: StoredUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  setUser: (user: StoredUser) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readAuthFromStorage(): { user: StoredUser | null; token: string | null } {
  const token = getToken()
  const user = getStoredUser()
  if (!token || !user) {
    return { user: null, token: null }
  }
  return { user, token }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const initial = readAuthFromStorage()
  const [user, setUser] = useState<StoredUser | null>(initial.user)
  const [token, setTokenState] = useState<string | null>(initial.token)
  const [isLoading, setIsLoading] = useState(true)

  const syncFromStorage = useCallback(() => {
    const { user: storedUser, token: storedToken } = readAuthFromStorage()
    setUser(storedUser)
    setTokenState(storedToken)
    return !!storedToken && !!storedUser
  }, [])

  useEffect(() => {
    async function bootstrap() {
      if (!getToken()) {
        setIsLoading(false)
        return
      }
      try {
        const me = await authService.getMe()
        setUser(me)
        setTokenState(getToken())
      } catch {
        clearAuth()
        setUser(null)
        setTokenState(null)
      } finally {
        setIsLoading(false)
      }
    }
    bootstrap()
  }, [])

  useEffect(() => {
    function onStorage() {
      syncFromStorage()
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        const hasAuth = syncFromStorage()
        if (!hasAuth) {
          setUser(null)
          setTokenState(null)
        }
      }
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [syncFromStorage])

  const login = useCallback(async (email: string, password: string) => {
    const response = await authService.login({ email, password })
    setUser(response.user)
    setTokenState(response.token)
  }, [])

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      const response = await authService.register({ username, email, password })
      setUser(response.user)
      setTokenState(response.token)
    },
    [],
  )

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
    setTokenState(null)
    navigate('/login', { replace: true })
  }, [navigate])

  const refreshUser = useCallback(async () => {
    const me = await authService.getMe()
    setUser(me)
    setStoredUser(me)
  }, [])

  const updateUser = useCallback((next: StoredUser) => {
    setUser(next)
    setStoredUser(next)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      setUser: updateUser,
    }),
    [user, token, isLoading, login, register, logout, refreshUser, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
