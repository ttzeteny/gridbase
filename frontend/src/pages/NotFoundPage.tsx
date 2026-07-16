import { Link } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-16 text-center">
        <p className="font-mono text-sm text-gb-accent">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-gb-text">Page not found</h1>
        <p className="mt-2 max-w-sm text-sm text-gb-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8 flex gap-3">
          <Link to="/" className="btn-primary">
            Home
          </Link>
          <Link to="/leagues" className="btn-secondary">
            Browse leagues
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
