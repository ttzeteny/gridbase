import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { UserAvatar } from '../components/ui/UserAvatar'
import { CountryFlag } from '../components/ui/CountryFlag'
import { NationalitySelect } from '../components/ui/NationalitySelect'
import { useConfirm } from '../components/ui/ConfirmDialog'
import { getCountryName } from '../data/countries'
import { ApiError } from '../services/apiClient'
import { deleteAccount, removeAvatar, updateProfile, uploadAvatar } from '../services/userService'

export function ProfilePage() {
  const { user, setUser, logout } = useAuth()
  const confirm = useConfirm()
  const [username, setUsername] = useState(user?.username ?? '')
  const [nationality, setNationality] = useState(user?.nationality ?? '')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [removingAvatar, setRemovingAvatar] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setFeedback(null)
    try {
      const updated = await updateProfile({ username, nationality })
      setUser(updated)
      setUsername(updated.username)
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
    setFeedback(null)
    try {
      const updated = await uploadAvatar(file)
      setUser(updated)
      setFeedback('Avatar updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Avatar upload failed.')
    }
  }

  async function handleRemoveAvatar() {
    setRemovingAvatar(true)
    setError(null)
    setFeedback(null)
    try {
      const updated = await removeAvatar()
      setUser(updated)
      setFeedback('Photo removed.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not remove photo.')
    } finally {
      setRemovingAvatar(false)
    }
  }

  async function handleDeleteAccount() {
    const ok = await confirm({
      title: 'Delete account?',
      message:
        'This permanently deletes your account, removes you from every league you joined, and deletes any leagues you own (including their seasons, events, and results). This cannot be undone.',
      confirmLabel: 'Delete account',
      destructive: true,
    })
    if (!ok) return

    setDeleting(true)
    setError(null)
    setFeedback(null)
    try {
      await deleteAccount()
      logout()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete account.')
      setDeleting(false)
    }
  }

  return (
    <PageShell>
      <SectionHeader label="Account" title="Profile" description="Photo and nationality show on grids and results." />

      <div className="mx-auto max-w-lg space-y-6">
        <div className="card flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-3">
            <UserAvatar
              name={user?.username ?? ''}
              imageUrl={user?.avatarUrl}
              size="lg"
            />
            <div className="flex flex-col items-center gap-1.5">
              <label className="cursor-pointer text-sm font-medium text-gb-pearl hover:underline">
                Upload photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAvatar(e.target.files?.[0] ?? null)}
                />
              </label>
              {user?.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={removingAvatar}
                  className="text-sm font-medium text-gb-signal hover:underline disabled:opacity-50"
                >
                  {removingAvatar ? 'Removing...' : 'Remove photo'}
                </button>
              )}
            </div>
          </div>
          <dl className="space-y-3 text-sm sm:ml-4 sm:flex-1">
            <div>
              <dt className="text-gb-stone">Username</dt>
              <dd className="mt-1 flex items-center gap-2 text-2xl font-medium tracking-tight text-gb-paper">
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
                <p className="mt-1 text-xs text-gb-stone">
                  {getCountryName(user.nationality)}
                </p>
              )}
            </div>
            <div>
              <dt className="text-gb-stone">Email</dt>
              <dd className="mt-1 text-gb-pearl">{user?.email}</dd>
            </div>
          </dl>
        </div>

        <form onSubmit={handleSave} className="card space-y-4">
          <div>
            <label htmlFor="profile-username" className="block text-sm text-gb-muted">
              Username
            </label>
            <input
              id="profile-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={50}
              required
              className="input-field mt-1"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-sm text-gb-muted">Nationality</label>
            <NationalitySelect value={nationality} onChange={setNationality} />
          </div>
          {feedback && <p className="text-sm text-gb-pearl">{feedback}</p>}
          <button type="submit" disabled={saving || deleting} className="btn-primary disabled:opacity-50">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>

        {error && <p className="text-sm text-gb-signal">{error}</p>}

        <div className="space-y-3 border-t border-gb-border pt-6">
          <h2 className="text-sm font-medium text-gb-paper">Danger zone</h2>
          <p className="text-sm text-gb-muted">
            Deleting your account removes your profile, memberships, and any leagues you own.
          </p>
          <button
            type="button"
            className="btn-danger-outline disabled:opacity-50"
            onClick={handleDeleteAccount}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete account'}
          </button>
        </div>
      </div>
    </PageShell>
  )
}
