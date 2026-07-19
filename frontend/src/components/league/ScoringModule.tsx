import { useEffect, useState, type FormEvent } from 'react'
import { EditableModule } from '../ui/EditableModule'
import { useToast } from '../ui/Toast'
import { ApiError } from '../../services/apiClient'
import {
  getLeagueScoring,
  updateLeagueScoring,
  type PointAllocation,
} from '../../services/leagueService'

interface ScoringModuleProps {
  leagueId: number
  canEdit: boolean
}

const DEFAULT_ALLOCATIONS: PointAllocation[] = [
  { position: 1, points: 25 },
  { position: 2, points: 18 },
  { position: 3, points: 15 },
  { position: 4, points: 12 },
  { position: 5, points: 10 },
  { position: 6, points: 8 },
  { position: 7, points: 6 },
  { position: 8, points: 4 },
  { position: 9, points: 2 },
  { position: 10, points: 1 },
]

export function ScoringModule({ leagueId, canEdit }: ScoringModuleProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [allocations, setAllocations] = useState<PointAllocation[]>([])
  const [fastestLapBonus, setFastestLapBonus] = useState(0)
  const [draftAllocations, setDraftAllocations] = useState<PointAllocation[]>([])
  const [draftBonus, setDraftBonus] = useState(0)
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const scoring = await getLeagueScoring(leagueId)
      const rows =
        scoring.allocations.length > 0
          ? scoring.allocations
          : canEdit
            ? DEFAULT_ALLOCATIONS
            : []
      setAllocations(scoring.allocations)
      setFastestLapBonus(scoring.fastestLapBonus ?? 0)
      setDraftAllocations(rows.map((a) => ({ ...a })))
      setDraftBonus(scoring.fastestLapBonus ?? 0)
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not load scoring.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leagueId])

  function updateRow(index: number, patch: Partial<PointAllocation>) {
    setDraftAllocations((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    )
  }

  function addRow() {
    setDraftAllocations((prev) => {
      const nextPos = prev.length === 0 ? 1 : Math.max(...prev.map((r) => r.position)) + 1
      return [...prev, { position: nextPos, points: 0 }]
    })
  }

  function removeRow(index: number) {
    setDraftAllocations((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    const positions = draftAllocations.map((a) => a.position)
    if (new Set(positions).size !== positions.length) {
      toast('Each finishing position can only appear once.', 'error')
      return
    }
    setSaving(true)
    try {
      const updated = await updateLeagueScoring(leagueId, {
        fastestLapBonus: draftBonus > 0 ? draftBonus : 0,
        allocations: draftAllocations
          .map((a) => ({
            position: Number(a.position),
            points: Number(a.points),
          }))
          .sort((a, b) => a.position - b.position),
      })
      setAllocations(updated.allocations)
      setFastestLapBonus(updated.fastestLapBonus ?? 0)
      setDraftAllocations(updated.allocations.map((a) => ({ ...a })))
      setDraftBonus(updated.fastestLapBonus ?? 0)
      toast('Scoring saved.', 'success')
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not save scoring.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <section className="rounded-[14px] bg-gb-surface px-5 py-8 text-sm text-gb-muted">
        Loading scoring...
      </section>
    )
  }

  return (
    <EditableModule
      label="Scoring"
      title="Point system"
      description="Applies to all RACE sessions in this league. Optional fastest-lap bonus."
      canEdit={canEdit}
    >
      {(editing) =>
        editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[280px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gb-border text-gb-muted">
                    <th className="pb-2 pr-3 font-medium">Place</th>
                    <th className="pb-2 pr-3 font-medium">Points</th>
                    <th className="pb-2 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {draftAllocations.map((row, index) => (
                    <tr key={index} className="border-b border-gb-border/60">
                      <td className="py-2 pr-3">
                        <input
                          type="number"
                          min={1}
                          className="input-field w-20"
                          value={row.position}
                          onChange={(e) =>
                            updateRow(index, { position: Number(e.target.value) || 1 })
                          }
                          required
                        />
                      </td>
                      <td className="py-2 pr-3">
                        <input
                          type="number"
                          min={0}
                          className="input-field w-24"
                          value={row.points}
                          onChange={(e) =>
                            updateRow(index, { points: Number(e.target.value) || 0 })
                          }
                          required
                        />
                      </td>
                      <td className="py-2">
                        <button
                          type="button"
                          className="text-sm text-gb-muted hover:text-gb-pearl"
                          onClick={() => removeRow(index)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn-secondary px-3 py-1.5" onClick={addRow}>
              Add place
            </button>
            <div className="max-w-xs">
              <label className="mb-1.5 block text-sm text-gb-muted">
                Fastest lap bonus (0 = off)
              </label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={draftBonus}
                onChange={(e) => setDraftBonus(Number(e.target.value) || 0)}
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
              {saving ? 'Saving...' : 'Save scoring'}
            </button>
          </form>
        ) : allocations.length === 0 ? (
          <p className="text-sm text-gb-muted">
            No point system configured yet.
            {canEdit && ' Edit to set finishing positions and an optional fastest-lap bonus.'}
          </p>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 text-left text-sm text-gb-muted hover:text-gb-pearl"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              <span>
                {expanded
                  ? 'Hide scoring details'
                  : 'Click to expand and see how scoring works'}
              </span>
              <span className="btn-secondary shrink-0 px-3 py-1.5">
                {expanded ? 'Collapse' : 'Expand'}
              </span>
            </button>
            {expanded && (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[200px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-gb-border text-gb-muted">
                        <th className="pb-2 pr-4 font-medium">Place</th>
                        <th className="pb-2 font-medium">Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allocations.map((row) => (
                        <tr key={row.position} className="border-b border-gb-border/60">
                          <td className="py-2 pr-4 text-gb-text">P{row.position}</td>
                          <td className="py-2 text-gb-paper">{row.points}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-sm text-gb-muted">
                  Fastest lap bonus:{' '}
                  <span className="text-gb-text">
                    {fastestLapBonus > 0 ? `+${fastestLapBonus} pt` : 'Off'}
                  </span>
                </p>
              </div>
            )}
          </div>
        )
      }
    </EditableModule>
  )
}
