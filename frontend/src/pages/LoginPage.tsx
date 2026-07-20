import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const sessionExpired = searchParams.get('reason') === 'session'
  const fromQuery = searchParams.get('from')
  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? fromQuery ?? '/dashboard'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setInfo(null)
    setIsSubmitting(true)

    try {
      await login(email, password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          Log in
        </h1>
        <p className="mt-3 text-base text-gb-pearl">
          Access your leagues and manage your groups.
        </p>

        <form onSubmit={handleSubmit} className="card mt-10 space-y-5">
          {sessionExpired && !error && !info && (
            <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
              Your session expired. Please sign in again.
            </div>
          )}
          {info && (
            <div className="rounded-[14px] bg-gb-graphite px-4 py-3 text-sm text-gb-pearl">
              {info}
            </div>
          )}
          {error && (
            <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-2 block text-sm text-gb-muted">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-gb-muted">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="input-field"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full disabled:opacity-50"
          >
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gb-muted">
          No account?{' '}
          <Link to="/register" className="text-link">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
