import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { LeagueTypeSelect } from '../components/league/LeagueTypeSelect'
import { ImageCropModal, readImageFileAsDataUrl } from '../components/ui/ImageCropModal'
import { ApiError } from '../services/apiClient'
import { createLeague, uploadLeagueImage } from '../services/leagueService'

export function CreateLeaguePage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('ACC')
  const [customLabel, setCustomLabel] = useState('')
  const [discordUrl, setDiscordUrl] = useState('')
  const [isPublic, setIsPublic] = useState(true)
  const [ownerIsDriver, setOwnerIsDriver] = useState(true)
  const [image, setImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handlePickFile(file: File | null) {
    if (!file) return
    setCropSrc(await readImageFileAsDataUrl(file))
  }

  function handleCropped(file: File) {
    setImage(file)
    setPreviewUrl(URL.createObjectURL(file))
    setCropSrc(null)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (type === 'CUSTOM' && !customLabel.trim()) {
      setError('Enter a custom type label.')
      return
    }
    setSubmitting(true)
    try {
      const league = await createLeague({
        name,
        description: description || undefined,
        type,
        customTypeLabel: type === 'CUSTOM' ? customLabel.trim() : undefined,
        isPublic,
        discordUrl: discordUrl || undefined,
        ownerIsDriver,
      })
      if (image) {
        await uploadLeagueImage(league.id, image)
      }
      navigate(`/leagues/${league.id}`, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create league.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell>
      <SectionHeader
        label="New league"
        title="Create a league"
        description="You become owner and admin. You can edit everything later."
      />

      <form onSubmit={handleSubmit} className="mx-auto max-w-lg space-y-4 panel-paper p-6 sm:p-8">
        <div>
          <label className="mb-1.5 block text-sm text-gb-ink/60">Name</label>
          <input
            className="w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-gb-ink/60">Description</label>
          <textarea
            className="min-h-24 w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <LeagueTypeSelect
          type={type}
          customLabel={customLabel}
          onTypeChange={setType}
          onCustomLabelChange={setCustomLabel}
          variant="light"
        />
        <div>
          <label className="mb-1.5 block text-sm text-gb-ink/60">Discord (optional)</label>
          <input
            className="w-full rounded-sm border border-gb-ink/20 bg-white px-3 py-2.5 text-gb-ink outline-none focus:border-gb-accent"
            value={discordUrl}
            onChange={(e) => setDiscordUrl(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-gb-ink/60">Cover (optional, 16:9)</label>
          {previewUrl && (
            <img
              src={previewUrl}
              alt=""
              className="mb-3 aspect-video w-full rounded-sm object-cover"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handlePickFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gb-ink/60"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gb-ink/70">
          <input
            type="checkbox"
            checked={ownerIsDriver}
            onChange={(e) => setOwnerIsDriver(e.target.checked)}
          />
          I participate as a driver
        </label>
        <label className="flex items-center gap-2 text-sm text-gb-ink/70">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
          />
          List on Discover
        </label>
        {error && <p className="text-sm text-gb-signal">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-sm bg-gb-ink px-5 py-2.5 text-sm font-medium text-gb-paper transition hover:bg-gb-ink/90 disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create league'}
        </button>
      </form>

      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          onCancel={() => setCropSrc(null)}
          onCropped={handleCropped}
        />
      )}
    </PageShell>
  )
}
