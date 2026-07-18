import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../services/apiClient'
import * as authService from '../services/authService'
import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { acceptSession } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'working' | 'done' | 'error'>('working')

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setError('Missing verification token.')
      setStatus('error')
      return
    }

    let cancelled = false

    async function run() {
      try {
        const response = await authService.verifyEmail(token!)
        if (cancelled) return
        acceptSession(response)
        setStatus('done')
        navigate('/dashboard', { replace: true })
      } catch (err) {
        if (cancelled) return
        if (err instanceof ApiError) {
          setError(err.message)
        } else {
          setError('Verification failed. The link may be invalid or expired.')
        }
        setStatus('error')
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [searchParams, navigate, acceptSession])

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col px-5 py-16">
        <p className="section-label">Account</p>
        <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper">
          {status === 'working' && 'Verifying email…'}
          {status === 'done' && 'Email verified'}
          {status === 'error' && 'Verification failed'}
        </h1>
        {status === 'working' && (
          <p className="mt-3 text-base text-gb-pearl">Please wait a moment.</p>
        )}
        {error && (
          <div className="card mt-8 space-y-4">
            <p className="text-sm text-gb-pearl">{error}</p>
            <Link to="/login" className="btn-primary inline-flex w-full justify-center">
              Back to log in
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
