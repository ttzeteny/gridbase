import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import * as authService from '../services/authService'
import { Navbar } from '../components/layout/Navbar'

export function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)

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
      await authService.register({ username, email, password })
      setRegisteredEmail(email.trim())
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
    `input-field ${hasError ? 'border-gb-signal' : ''}`

  if (registeredEmail) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto flex max-w-md flex-col px-5 py-16">
          <p className="section-label">Account</p>
          <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
            Check your email
          </h1>
          <p className="mt-3 text-base text-gb-pearl">
            We sent a verification link to{' '}
            <span className="text-gb-paper">{registeredEmail}</span>. Open it to activate
            your account, then log in.
          </p>
          <p className="mt-6 text-sm text-gb-muted">
            Didn&apos;t get it? Check spam, or{' '}
            <Link
              to={`/login?resend=${encodeURIComponent(registeredEmail)}`}
              className="text-link"
            >
              resend from the login page
            </Link>
            .
          </p>
          <Link to="/login" className="btn-primary mt-10 inline-flex w-full justify-center">
            Go to log in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          Create account
        </h1>
        <p className="mt-3 text-base text-gb-pearl">
          For organisers and drivers sim, karting, or track days.
        </p>

        <form onSubmit={handleSubmit} className="card mt-10 space-y-5">
          {error && (
            <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-2 block text-sm text-gb-muted">Username</span>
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
            <span className="mb-2 block text-sm text-gb-muted">Email</span>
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
            <span className="mb-2 block text-sm text-gb-muted">Password</span>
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
            <span className="mb-2 block text-sm text-gb-muted">Confirm password</span>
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

          <p className="text-sm text-gb-muted">
            By creating an account, you acknowledge that you have read and understood our{' '}
            <Link to="/privacy" className="text-link">
              Privacy Policy
            </Link>
            .
          </p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full disabled:opacity-50"
          >
            {isSubmitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gb-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-link">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
