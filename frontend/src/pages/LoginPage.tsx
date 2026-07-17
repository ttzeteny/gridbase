import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const search = new URLSearchParams(location.search)
  const sessionExpired = search.get('reason') === 'session'
  const fromQuery = search.get('from')
  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? fromQuery ?? '/dashboard'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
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
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-wide text-gb-text">
          Log in
        </h1>
        <p className="mt-2 text-sm text-gb-muted">
          Access your leagues and manage your groups.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4 panel-paper p-6 sm:p-8">
          {sessionExpired && !error && (
            <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm text-gb-ink">
              Your session expired. Please sign in again.
            </div>
          )}
          {error && (
            <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm text-gb-ink">
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-sm bg-gb-ink px-5 py-2.5 text-sm font-medium text-gb-paper transition hover:bg-gb-ink/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gb-muted">
          No account?{' '}
          <Link to="/register" className="text-gb-accent hover:text-gb-accent-hover">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  )
}
