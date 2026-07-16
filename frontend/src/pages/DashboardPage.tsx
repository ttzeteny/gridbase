import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'

export function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col px-5 py-12">
        <div className="mx-auto w-full max-w-5xl animate-fade-in-up">
          <h1 className="text-2xl font-semibold text-gb-text">Dashboard</h1>
        </div>
      </main>
      <Footer />
    </div>
  )
}
