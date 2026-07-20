import { Navigate, Link } from 'react-router-dom'
import { HowItWorks } from '../components/landing/HowItWorks'
import { AboutTheProject } from '../components/landing/AboutTheProject'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { useAuth } from '../context/AuthContext'
import heroCars from '../assets/cars.png'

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
    <div className="flex min-h-screen flex-col">
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <img
          src={heroCars}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[center_52%]"
        />
        <div className="absolute inset-0 bg-gb-bg/55" />

        <div className="relative z-10 flex flex-1 flex-col">
          <Navbar />

          <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center px-5 pb-24 pt-16 text-center sm:pt-24 md:pt-28">
            <h1 className="animate-fade-rise max-w-4xl text-[48px] font-medium leading-[0.96] tracking-[-0.04em] text-gb-paper sm:text-[72px] md:text-[96px]">
              GridBase
            </h1>
            <p className="animate-fade-in mt-6 max-w-md text-base leading-relaxed text-gb-pearl sm:text-lg">
              Build leagues, fill grids, run sessions, and publish results for
              sim racing, karting, and track day crews.
            </p>
            <div className="animate-fade-in-delayed mt-10 flex flex-wrap items-center justify-center gap-3">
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

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 pb-10 sm:pb-16">
        <HowItWorks />
        <AboutTheProject />
      </main>

      <Footer />
    </div>
  )
}
