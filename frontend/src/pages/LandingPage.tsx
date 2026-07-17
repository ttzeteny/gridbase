import { Navigate, Link } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { HowItWorks } from '../components/landing/HowItWorks'
import { useAuth } from '../context/AuthContext'

export function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gb-muted">
        Loading...
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <PageShell wide>
      <section className="relative -mx-5 overflow-hidden border-b border-gb-border px-5 pb-16 pt-8 sm:pb-24 sm:pt-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(105deg, transparent 40%, rgba(232,163,23,0.12) 40%, rgba(232,163,23,0.12) 42%, transparent 42%), linear-gradient(105deg, transparent 55%, rgba(242,239,232,0.04) 55%, rgba(242,239,232,0.04) 70%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl">
          <p className="font-display text-5xl font-bold uppercase leading-none tracking-wide text-gb-text sm:text-7xl md:text-8xl">
            Grid
            <span className="text-gb-accent">Base</span>
          </p>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-gb-muted sm:text-lg">
            Build leagues, fill grids, run sessions, and publish results for
            sim racing, karting, and track day crews.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary">
              Get started
            </Link>
            <Link to="/leagues" className="btn-secondary">
              Browse leagues
            </Link>
          </div>
        </div>
      </section>

      <HowItWorks />
    </PageShell>
  )
}
