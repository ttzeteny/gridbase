import { useState, type FormEvent } from 'react'
import { useToast } from '../ui/Toast'
import { useConfirm } from '../ui/ConfirmDialog'
import { ApiError } from '../../services/apiClient'
import {
  createSeason,
  deleteSeason,
  updateSeason,
  type EventDetail,
  type Season,
} from '../../services/eventService'

interface SeasonManagePanelProps {
  leagueId: number
  seasons: Season[]
  eventsBySeason: Record<number, EventDetail[]>
  reload: () => Promise<void> | void
}

/** Admin-only panel for add / rename / toggle / delete seasons. */
export function SeasonManagePanel({
  leagueId,
  seasons,
  eventsBySeason,
  reload,
}: SeasonManagePanelProps) {
  const { toast } = useToast()
  const [seasonName, setSeasonName] = useState('')
  const [creating, setCreating] = useState(false)

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      await createSeason(leagueId, seasonName.trim())
      setSeasonName('')
      toast('Season created.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not create season.', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="rounded-sm border border-gb-border bg-gb-surface p-5">
      <p className="section-label mb-3">Manage seasons</p>
      {seasons.length === 0 ? (
        <p className="mb-4 text-sm text-gb-muted">No seasons yet.</p>
      ) : (
        <ul className="mb-4 divide-y divide-gb-border">
          {seasons.map((season) => (
            <SeasonRow
              key={season.id}
              season={season}
              eventCount={(eventsBySeason[season.id] ?? []).length}
              reload={reload}
            />
          ))}
        </ul>
      )}
      <form onSubmit={handleCreate} className="flex flex-wrap gap-3">
        <input
          className="input-field max-w-xs"
          placeholder="New season name"
          value={seasonName}
          onChange={(e) => setSeasonName(e.target.value)}
          required
        />
        <button type="submit" disabled={creating} className="btn-primary disabled:opacity-50">
          Add season
        </button>
      </form>
    </div>
  )
}

interface SeasonRowProps {
  season: Season
  eventCount: number
  reload: () => Promise<void> | void
}

function SeasonRow({ season, eventCount, reload }: SeasonRowProps) {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [name, setName] = useState(season.name)
  const [isActive, setIsActive] = useState(season.isActive)
  const [saving, setSaving] = useState(false)

  const dirty = name.trim() !== season.name || isActive !== season.isActive

  async function handleSave() {
    setSaving(true)
    try {
      await updateSeason(season.id, name.trim(), isActive)
      toast('Season updated.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update season.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete season?',
      message: `"${season.name}" and all of its events, sessions and results will be permanently deleted.`,
      confirmLabel: 'Delete season',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteSeason(season.id)
      toast('Season deleted.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete season.', 'error')
    }
  }

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <input
        className="input-field max-w-xs"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label className="flex items-center gap-2 text-sm text-gb-muted">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
        Active
      </label>
      <span className="text-xs text-gb-muted">
        {eventCount} event{eventCount === 1 ? '' : 's'}
      </span>
      <button
        type="button"
        className="btn-primary px-3 py-1.5 disabled:opacity-40"
        onClick={handleSave}
        disabled={!dirty || saving || !name.trim()}
      >
        Save
      </button>
      <button type="button" className="btn-danger-outline" onClick={handleDelete}>
        Delete
      </button>
    </li>
  )
}

/** Newest first by id (higher id = newer). */
export function sortSeasonsNewestFirst(seasons: Season[]): Season[] {
  return [...seasons].sort((a, b) => b.id - a.id)
}
