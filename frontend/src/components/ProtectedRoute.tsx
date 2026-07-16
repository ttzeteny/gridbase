import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getToken } from '../utils/tokenStorage'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const hasToken = !!getToken()

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gb-muted">
        Loading...
      </div>
    )
  }

  if (!isAuthenticated || !hasToken) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
