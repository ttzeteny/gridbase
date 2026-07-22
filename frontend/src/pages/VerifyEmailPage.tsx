import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import * as authService from '../services/authService'
import { Navbar } from '../components/layout/Navbar'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') ?? ''
  const [error, setError] = useState<string | null>(null)
  const [isVerifying, setIsVerifying] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function run() {
      if (!token) {
        setError('This verification link is missing a token.')
        setIsVerifying(false)
        return
      }

      try {
        await authService.verifyEmail(token)
        if (!cancelled) {
          navigate('/login?verified=1', { replace: true })
        }
      } catch (err) {
        if (cancelled) return
        if (err instanceof ApiError) {
          setError(err.message)
        } else {
          setError('Verification failed. Please try again.')
        }
        setIsVerifying(false)
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [token, navigate])

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          Verify email
        </h1>
        <div className="card mt-10 space-y-5">
          {isVerifying && (
            <p className="text-sm text-gb-pearl">Confirming your email address…</p>
          )}
          {error && (
            <>
              <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
                {error}
              </div>
              <Link to="/login" className="btn-primary inline-flex w-full justify-center">
                Back to log in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
