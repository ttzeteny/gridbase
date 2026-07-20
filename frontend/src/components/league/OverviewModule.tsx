import { useEffect, useState, type FormEvent } from 'react'
import { EditableModule } from '../ui/EditableModule'
import { ImageCropModal, readImageFileAsDataUrl } from '../ui/ImageCropModal'
import { useToast } from '../ui/Toast'
import { useConfirm } from '../ui/ConfirmDialog'
import { ApiError } from '../../services/apiClient'
import {
  deleteLeague,
  updateLeague,
  uploadLeagueImage,
  type League,
} from '../../services/leagueService'
import { formatLeagueType } from './leagueConstants'
import { LeagueTypeSelect } from './LeagueTypeSelect'
import { assetUrl } from '../../utils/apiBase'

interface OverviewModuleProps {
  league: League
  canEdit: boolean
  canDelete: boolean
  onChange: (league: League) => void
  onDeleted: () => void
}

export function OverviewModule({
  league,
  canEdit,
  canDelete,
  onChange,
  onDeleted,
}: OverviewModuleProps) {
  const { toast } = useToast()
  const confirm = useConfirm()

  const [name, setName] = useState(league.name)
  const [description, setDescription] = useState(league.description ?? '')
  const [type, setType] = useState(league.type)
  const [customLabel, setCustomLabel] = useState(league.customTypeLabel ?? '')
  const [discord, setDiscord] = useState(league.discordUrl ?? '')
  const [contactEmail, setContactEmail] = useState(league.contactEmail ?? '')
  const [isPublic, setIsPublic] = useState(league.isPublic)
  const [saving, setSaving] = useState(false)
  const [cropSrc, setCropSrc] = useState<string | null>(null)
  const coverUrl = assetUrl(league.imageUrl)

  useEffect(() => {
    setName(league.name)
    setDescription(league.description ?? '')
    setType(league.type)
    setCustomLabel(league.customTypeLabel ?? '')
    setDiscord(league.discordUrl ?? '')
    setContactEmail(league.contactEmail ?? '')
    setIsPublic(league.isPublic)
  }, [league])

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await updateLeague(league.id, {
        name,
        description,
        type,
        customTypeLabel: type === 'CUSTOM' ? customLabel.trim() : undefined,
        isPublic,
        discordUrl: discord || undefined,
        contactEmail: contactEmail || undefined,
      })
      onChange(updated)
      toast('League details saved.', 'success')
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not save details.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handlePickCover(file: File | null) {
    if (!file) return
    setCropSrc(await readImageFileAsDataUrl(file))
  }

  async function handleCroppedCover(file: File) {
    setCropSrc(null)
    try {
      onChange(await uploadLeagueImage(league.id, file))
      toast('Cover image updated.', 'success')
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Image upload failed.', 'error')
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete league?',
      message: `This permanently deletes "${league.name}" along with its seasons, events, sessions, results and roster. This cannot be undone.`,
      confirmLabel: 'Delete league',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteLeague(league.id)
      toast('League deleted.', 'success')
      onDeleted()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete league.', 'error')
    }
  }

  return (
    <>
    <EditableModule
      label="Overview"
      title="Details"
      canEdit={canEdit}
      headerAction={
        canDelete ? (
          <button type="button" className="btn-danger-outline" onClick={handleDelete}>
            Delete league
          </button>
        ) : undefined
      }
    >
      {(editing) =>
        editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-gb-muted">Name</label>
                <input
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-gb-muted">Description</label>
                <textarea
                  className="input-field min-h-24"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <LeagueTypeSelect
                  type={type}
                  customLabel={customLabel}
                  onTypeChange={setType}
                  onCustomLabelChange={setCustomLabel}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-gb-muted">Discord link</label>
                <input
                  className="input-field"
                  value={discord}
                  onChange={(e) => setDiscord(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-gb-muted">Contact email</label>
                <input
                  type="email"
                  className="input-field"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-gb-muted">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              Public on Discover
            </label>
            <div>
              <label className="mb-1.5 block text-sm text-gb-muted">Cover image (16:9)</label>
              {coverUrl && (
                <img
                  src={coverUrl}
                  alt=""
                  className="mb-3 aspect-video w-full max-w-md rounded-[14px] object-cover"
                />
              )}
              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm text-gb-muted file:mr-3 file:rounded-full file:border-0 file:bg-gb-elevated file:px-4 file:py-1.5 file:text-sm file:font-medium file:text-gb-paper"
                onChange={(e) => handlePickCover(e.target.files?.[0] ?? null)}
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        ) : (
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-gb-muted">Type</dt>
              <dd className="mt-0.5 text-gb-text">
                {formatLeagueType(league.type, league.customTypeLabel)}
              </dd>
            </div>
            <div>
              <dt className="text-gb-muted">Visibility</dt>
              <dd className="mt-0.5 text-gb-text">{league.isPublic ? 'Public' : 'Private'}</dd>
            </div>
            <div>
              <dt className="text-gb-muted">Discord</dt>
              <dd className="mt-0.5 text-gb-text">
                {league.discordUrl ? (
                  <a
                    href={league.discordUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    Server link
                  </a>
                ) : (
                  <span className="text-gb-muted">Not set</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-gb-muted">Contact email</dt>
              <dd className="mt-0.5 text-gb-text">
                {league.contactEmail ?? <span className="text-gb-muted">Not set</span>}
              </dd>
            </div>
          </dl>
        )
      }
    </EditableModule>
    {cropSrc && (
      <ImageCropModal
        imageSrc={cropSrc}
        onCancel={() => setCropSrc(null)}
        onCropped={handleCroppedCover}
      />
    )}
    </>
  )
}
