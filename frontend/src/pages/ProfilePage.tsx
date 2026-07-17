import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { UserAvatar } from '../components/ui/UserAvatar'
import { CountryFlag } from '../components/ui/CountryFlag'
import { NationalitySelect } from '../components/ui/NationalitySelect'
import { getCountryName } from '../data/countries'
import { ApiError } from '../services/apiClient'
import { updateProfile, uploadAvatar } from '../services/userService'

export function ProfilePage() {
  const { user, setUser } = useAuth()
  const [nationality, setNationality] = useState(user?.nationality ?? '')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const updated = await updateProfile(nationality)
      setUser(updated)
      setFeedback('Profile updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update profile.')
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatar(file: File | null) {
    if (!file) return
    setError(null)
    try {
      const updated = await uploadAvatar(file)
      setUser(updated)
      setFeedback('Avatar updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Avatar upload failed.')
    }
  }

  return (
    <PageShell>
      <SectionHeader label="Account" title="Profile" description="Photo and nationality show on grids and results." />

      <div className="mx-auto max-w-lg space-y-6">
        <div className="panel-paper flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-3">
            <UserAvatar
              name={user?.username ?? ''}
              imageUrl={user?.avatarUrl}
              size="lg"
            />
            <label className="cursor-pointer text-sm font-medium text-gb-signal hover:underline">
              Upload photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAvatar(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          <dl className="space-y-3 text-sm sm:ml-4 sm:flex-1">
            <div>
              <dt className="text-gb-ink/50">Username</dt>
              <dd className="mt-1 flex items-center gap-2 font-display text-2xl font-semibold uppercase tracking-wide text-gb-ink">
                {user?.username}
                {user?.nationality && (
                  <CountryFlag
                    code={user.nationality}
                    title={getCountryName(user.nationality) ?? undefined}
                    className="flag-lg"
                  />
                )}
              </dd>
              {user?.nationality && (
                <p className="mt-1 text-xs text-gb-ink/50">
                  {getCountryName(user.nationality)}
                </p>
              )}
            </div>
            <div>
              <dt className="text-gb-ink/50">Email</dt>
              <dd className="mt-1 text-gb-ink">{user?.email}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSave} className="card space-y-4">
          <label className="block text-sm text-gb-muted">Nationality</label>
          <NationalitySelect value={nationality} onChange={setNationality} />
          {feedback && <p className="text-sm text-gb-accent">{feedback}</p>}
          {error && <p className="text-sm text-gb-signal">{error}</p>}
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </div>
    </PageShell>
  )
}
