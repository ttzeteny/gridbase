import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' })
      return
    }

    setIsSubmitting(true)
    try {
      await register(username, email, password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        if (err.errors) setFieldErrors(err.errors)
      } else {
        setError('Registration failed. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass = (hasError: boolean) =>
    `w-full rounded-sm border bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent ${
      hasError ? 'border-gb-signal' : 'border-gb-ink/20'
    }`

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-wide text-gb-text">
          Create account
        </h1>
        <p className="mt-2 text-sm text-gb-muted">
          For organisers and drivers — sim, karting, or track days.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4 panel-paper p-6 sm:p-8">
          {error && (
            <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm text-gb-ink">
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Username</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              className={fieldClass(!!fieldErrors.username)}
            />
            {fieldErrors.username && (
              <span className="mt-1 block text-xs text-gb-signal">{fieldErrors.username}</span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={fieldClass(!!fieldErrors.email)}
            />
            {fieldErrors.email && (
              <span className="mt-1 block text-xs text-gb-signal">{fieldErrors.email}</span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className={fieldClass(!!fieldErrors.password)}
            />
            {fieldErrors.password && (
              <span className="mt-1 block text-xs text-gb-signal">{fieldErrors.password}</span>
            )}
          </label>

          <label className="block">
            <span className="mb-1 block text-sm text-gb-ink/60">Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              className={fieldClass(!!fieldErrors.confirmPassword)}
            />
            {fieldErrors.confirmPassword && (
              <span className="mt-1 block text-xs text-gb-signal">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-sm bg-gb-ink px-5 py-2.5 text-sm font-medium text-gb-paper transition hover:bg-gb-ink/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gb-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-gb-accent hover:text-gb-accent-hover">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
