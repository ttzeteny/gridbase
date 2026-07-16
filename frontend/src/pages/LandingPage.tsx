import { Link } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { HowItWorks } from '../components/landing/HowItWorks'

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-gb-border px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-2xl animate-fade-in-up">
              <p className="mb-4 inline-flex rounded-full border border-gb-border bg-gb-surface/50 px-3 py-1 text-xs text-gb-muted">
                Simulator · Karting · Track days
              </p>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight text-gb-text sm:text-5xl">
                Organise your motorsport group in one place.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-gb-muted sm:text-lg">
                Whether you run an iRacing league, a karting championship, or a
                casual track day crew — browse public groups and apply to join.
                League creation and organiser tools are coming in the next release.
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
          </div>
        </section>

        <section className="px-5 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-lg font-medium text-gb-text">What you can run</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="card transition duration-300 hover:border-gb-accent/20 hover:bg-gb-surface/70">
                <h3 className="font-medium text-gb-text">Simulator leagues</h3>
                <p className="mt-2 text-sm leading-relaxed text-gb-muted">
                  ACC, iRacing, or anything else — seasons, grids, and driver
                  sign-ups handled in one spot.
                </p>
              </div>
              <div className="card transition duration-300 hover:border-gb-accent/20 hover:bg-gb-surface/70">
                <h3 className="font-medium text-gb-text">Karting</h3>
                <p className="mt-2 text-sm leading-relaxed text-gb-muted">
                  Local championships or arrive-and-drive series. Set join rules
                  and approve drivers before they&apos;re on the roster.
                </p>
              </div>
              <div className="card transition duration-300 hover:border-gb-accent/20 hover:bg-gb-surface/70">
                <h3 className="font-medium text-gb-text">Track days</h3>
                <p className="mt-2 text-sm leading-relaxed text-gb-muted">
                  Regular track day groups with shared info, contact details, and
                  a simple way for people to request a spot.
                </p>
              </div>
            </div>
          </div>
        </section>

        <HowItWorks />
      </main>

      <Footer />
    </div>
  )
}
