import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import * as authService from '../services/authService'
import { Navbar } from '../components/layout/Navbar'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    if (!token) {
      setError('This reset link is missing a token.')
      return
    }

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match' })
      return
    }

    setIsSubmitting(true)
    try {
      await authService.resetPassword(token, password)
      navigate('/login?reset=1', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        if (err.errors) setFieldErrors(err.errors)
      } else {
        setError('Could not reset password. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const fieldClass = (hasError: boolean) =>
    `input-field ${hasError ? 'border-gb-signal' : ''}`

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          Reset password
        </h1>
        <p className="mt-3 text-base text-gb-pearl">
          Choose a new password for your account.
        </p>

        <form onSubmit={handleSubmit} className="card mt-10 space-y-5">
          {error && (
            <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
              {error}
            </div>
          )}

          {!token && (
            <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
              This reset link is invalid. Request a new one from the forgot password page.
            </div>
          )}

          <label className="block">
            <span className="mb-2 block text-sm text-gb-muted">New password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className={fieldClass(!!fieldErrors.newPassword || !!fieldErrors.password)}
            />
            {(fieldErrors.newPassword || fieldErrors.password) && (
              <span className="mt-1 block text-xs text-gb-signal">
                {fieldErrors.newPassword || fieldErrors.password}
              </span>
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

          <button
            type="submit"
            disabled={isSubmitting || !token}
            className="btn-primary w-full disabled:opacity-50"
          >
            {isSubmitting ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gb-muted">
          <Link to="/login" className="text-link">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}
