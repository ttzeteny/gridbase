import { useAuth } from '../context/AuthContext'
import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { UserAvatar } from '../components/ui/UserAvatar'

export function ProfilePage() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 px-5 py-12">
        <div className="mx-auto max-w-lg animate-fade-in-up">
          <h1 className="text-2xl font-semibold text-gb-text">Profile</h1>
          <p className="mt-1 text-sm text-gb-muted">Your account details.</p>

          <div className="mt-8 card flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left">
            <UserAvatar name={user?.username ?? ''} size="lg" />
            <dl className="mt-6 space-y-4 text-sm sm:mt-0 sm:ml-6 sm:flex-1">
              <div>
                <dt className="text-gb-muted">Username</dt>
                <dd className="mt-1 text-lg font-medium text-gb-text">{user?.username}</dd>
              </div>
              <div>
                <dt className="text-gb-muted">Email</dt>
                <dd className="mt-1 text-gb-text">{user?.email}</dd>
              </div>
            </dl>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
