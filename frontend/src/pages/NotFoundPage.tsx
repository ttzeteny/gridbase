import { Link } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'

export function NotFoundPage() {
  return (
    <PageShell>
      <div className="flex flex-col items-center py-16 text-center">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-gb-accent">
          404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-wide text-gb-text">
          Off track
        </h1>
        <p className="mt-3 max-w-sm text-sm text-gb-muted">
          This page does not exist or has been moved.
        </p>
        <div className="mt-8 flex gap-3">
          <Link to="/" className="btn-primary">
            Home
          </Link>
          <Link to="/leagues" className="btn-secondary">
            Discover
          </Link>
        </div>
      </div>
    </PageShell>
  )
}
