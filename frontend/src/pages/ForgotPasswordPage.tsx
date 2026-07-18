import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import * as authService from '../services/authService'
import { Navbar } from '../components/layout/Navbar'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await authService.forgotPassword(email.trim())
      setDone(true)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Request failed. Please try again.')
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
          Forgot password
        </h1>
        <p className="mt-3 text-base text-gb-pearl">
          Enter your email and we&apos;ll send a reset link if an account exists.
        </p>

        {done ? (
          <div className="card mt-10 space-y-4">
            <p className="text-sm text-gb-pearl">
              If an account exists for that email, we sent a reset link. Check your inbox
              and spam folder.
            </p>
            <Link to="/login" className="btn-primary inline-flex w-full justify-center">
              Back to log in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card mt-10 space-y-5">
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
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isSubmitting ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-8 text-center text-sm text-gb-muted">
          <Link to="/login" className="text-link">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}
