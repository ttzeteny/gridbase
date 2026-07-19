import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EditableModule } from '../ui/EditableModule'
import { useToast } from '../ui/Toast'
import { useConfirm } from '../ui/ConfirmDialog'
import { ApiError } from '../../services/apiClient'
import {
  addSession,
  createEvent,
  deleteEvent,
  deleteSession,
  updateEvent,
  updateSession,
  type EventDetail,
  type Season,
  type SessionInfo,
  type SessionPayload,
} from '../../services/eventService'
import {
  SESSION_TYPES,
  formatSessionTime,
  formatSessionType,
  toApiDateTime,
  toInputDateTime,
} from './leagueConstants'
import { TrackPicker } from './TrackPicker'

type RaceMode = 'duration' | 'laps'

function parsePositive(value: string): number | null {
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

function buildSessionPayload(
  type: string,
  startsAt: string,
  durationValue: string,
  lapValue: string,
  raceMode: RaceMode,
): SessionPayload | { error: string } {
  if (!startsAt) {
    return { error: 'Set a date and time for the session.' }
  }

  if (type === 'RACE') {
    if (raceMode === 'laps') {
      const lapCount = parsePositive(lapValue)
      if (lapCount == null) return { error: 'Set a lap count for the race.' }
      return { type, startsAt: toApiDateTime(startsAt), durationMinutes: null, lapCount }
    }
    const durationMinutes = parsePositive(durationValue)
    if (durationMinutes == null) return { error: 'Set a duration in minutes for the race.' }
    return { type, startsAt: toApiDateTime(startsAt), durationMinutes, lapCount: null }
  }

  const durationMinutes = parsePositive(durationValue)
  if (durationMinutes == null) {
    return { error: 'Set a duration in minutes for the session.' }
  }
  return { type, startsAt: toApiDateTime(startsAt), durationMinutes, lapCount: null }
}

interface EventsModuleProps {
  season: Season
  events: EventDetail[]
  canEdit: boolean
  reload: () => Promise<void> | void
  leagueType?: string
}

export function EventsModule({ season, events, canEdit, reload, leagueType }: EventsModuleProps) {
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [trackName, setTrackName] = useState('')
  const [includePractice, setIncludePractice] = useState(true)
  const [includeQuali, setIncludeQuali] = useState(true)
  const [includeRace, setIncludeRace] = useState(true)
  const [practiceAt, setPracticeAt] = useState('')
  const [qualiAt, setQualiAt] = useState('')
  const [raceAt, setRaceAt] = useState('')
  const [practiceDuration, setPracticeDuration] = useState('')
  const [qualiDuration, setQualiDuration] = useState('')
  const [raceMode, setRaceMode] = useState<RaceMode>('duration')
  const [raceDuration, setRaceDuration] = useState('')
  const [raceLaps, setRaceLaps] = useState('')
  const [creating, setCreating] = useState(false)

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault()
    const sessions: SessionPayload[] = []

    if (includePractice && practiceAt) {
      const result = buildSessionPayload('PRACTICE', practiceAt, practiceDuration, '', 'duration')
      if ('error' in result) {
        toast(result.error, 'error')
        return
      }
      sessions.push(result)
    }
    if (includeQuali && qualiAt) {
      const result = buildSessionPayload('QUALIFYING', qualiAt, qualiDuration, '', 'duration')
      if ('error' in result) {
        toast(result.error, 'error')
        return
      }
      sessions.push(result)
    }
    if (includeRace && raceAt) {
      const result = buildSessionPayload('RACE', raceAt, raceDuration, raceLaps, raceMode)
      if ('error' in result) {
        toast(result.error, 'error')
        return
      }
      sessions.push(result)
    }
    if (sessions.length === 0) {
      toast('Add at least one session with a date and time.', 'error')
      return
    }
    setCreating(true)
    try {
      await createEvent(season.id, { name, trackName, sessions })
      setName('')
      setTrackName('')
      setPracticeAt('')
      setQualiAt('')
      setRaceAt('')
      setPracticeDuration('')
      setQualiDuration('')
      setRaceDuration('')
      setRaceLaps('')
      toast('Event created.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not create event.', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <EditableModule label="Season" title={season.name} canEdit={canEdit}>
      {(editing) => (
        <div className="space-y-4">
          {events.length === 0 ? (
            <p className="text-sm text-gb-muted">No events in this season yet.</p>
          ) : editing ? (
            <div className="space-y-4">
              {events.map((ev) => (
                <EventRow key={ev.id} event={ev} reload={reload} leagueType={leagueType} />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-gb-border overflow-hidden rounded-[14px] bg-gb-elevated">
              {events.map((ev) => (
                <li key={ev.id}>
                  <Link
                    to={`/events/${ev.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-gb-elevated"
                  >
                    <div>
                      <p className="font-medium text-gb-text">{ev.name}</p>
                      <p className="text-xs text-gb-muted">
                        {ev.trackName}
                        {ev.trackLocation ? ` · ${ev.trackLocation}` : ''}
                      </p>
                    </div>
                    <span className="text-[13px] font-medium text-gb-pearl">
                      {ev.sessions.length} session{ev.sessions.length === 1 ? '' : 's'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {editing && (
            <form
              onSubmit={handleCreateEvent}
              className="space-y-3 border-t border-gb-border pt-4"
            >
              <p className="section-label">Add event</p>
              <input
                className="input-field"
                placeholder="Event name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div>
                <label className="mb-1.5 block text-xs text-gb-muted">Track</label>
                <TrackPicker
                  value={trackName}
                  onChange={setTrackName}
                  platform={leagueType}
                  required
                />
              </div>
              <div className="space-y-3 text-sm text-gb-muted">
                <div className="space-y-2">
                  <label className="flex flex-wrap items-center gap-3">
                    <input
                      type="checkbox"
                      checked={includePractice}
                      onChange={(e) => setIncludePractice(e.target.checked)}
                    />
                    Practice
                    <input
                      type="datetime-local"
                      className="input-field max-w-xs"
                      value={practiceAt}
                      onChange={(e) => setPracticeAt(e.target.value)}
                      disabled={!includePractice}
                    />
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      placeholder="Min"
                      className="input-field w-20"
                      value={practiceDuration}
                      onChange={(e) => setPracticeDuration(e.target.value)}
                      disabled={!includePractice}
                      title="Duration in minutes"
                    />
                  </label>
                </div>
                <div className="space-y-2">
                  <label className="flex flex-wrap items-center gap-3">
                    <input
                      type="checkbox"
                      checked={includeQuali}
                      onChange={(e) => setIncludeQuali(e.target.checked)}
                    />
                    Qualifying
                    <input
                      type="datetime-local"
                      className="input-field max-w-xs"
                      value={qualiAt}
                      onChange={(e) => setQualiAt(e.target.value)}
                      disabled={!includeQuali}
                    />
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      placeholder="Min"
                      className="input-field w-20"
                      value={qualiDuration}
                      onChange={(e) => setQualiDuration(e.target.value)}
                      disabled={!includeQuali}
                      title="Duration in minutes"
                    />
                  </label>
                </div>
                <div className="space-y-2">
                  <label className="flex flex-wrap items-center gap-3">
                    <input
                      type="checkbox"
                      checked={includeRace}
                      onChange={(e) => setIncludeRace(e.target.checked)}
                    />
                    Race
                    <input
                      type="datetime-local"
                      className="input-field max-w-xs"
                      value={raceAt}
                      onChange={(e) => setRaceAt(e.target.value)}
                      disabled={!includeRace}
                    />
                    <select
                      className="input-field max-w-[8rem]"
                      value={raceMode}
                      onChange={(e) => setRaceMode(e.target.value as RaceMode)}
                      disabled={!includeRace}
                    >
                      <option value="duration">Timed</option>
                      <option value="laps">Laps</option>
                    </select>
                    {raceMode === 'duration' ? (
                      <input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        placeholder="Min"
                        className="input-field w-20"
                        value={raceDuration}
                        onChange={(e) => setRaceDuration(e.target.value)}
                        disabled={!includeRace}
                        title="Duration in minutes"
                      />
                    ) : (
                      <input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        placeholder="Laps"
                        className="input-field w-20"
                        value={raceLaps}
                        onChange={(e) => setRaceLaps(e.target.value)}
                        disabled={!includeRace}
                        title="Number of laps"
                      />
                    )}
                  </label>
                </div>
              </div>
              <button type="submit" disabled={creating} className="btn-primary disabled:opacity-50">
                Add event
              </button>
            </form>
          )}
        </div>
      )}
    </EditableModule>
  )
}

interface EventRowProps {
  event: EventDetail
  reload: () => Promise<void> | void
}

function EventRow({ event, reload, leagueType }: EventRowProps & { leagueType?: string }) {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [name, setName] = useState(event.name)
  const [trackName, setTrackName] = useState(event.trackName)
  const [saving, setSaving] = useState(false)

  const dirty = name.trim() !== event.name || trackName.trim() !== event.trackName

  async function handleSave() {
    setSaving(true)
    try {
      await updateEvent(event.id, { name: name.trim(), trackName: trackName.trim() })
      toast('Event updated.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update event.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete event?',
      message: `"${event.name}" and all of its sessions and results will be permanently deleted.`,
      confirmLabel: 'Delete event',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteEvent(event.id)
      toast('Event deleted.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete event.', 'error')
    }
  }

  return (
    <div className="rounded-[14px] bg-gb-elevated p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs text-gb-muted">Event name</label>
          <input
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-gb-muted">Track</label>
          <TrackPicker value={trackName} onChange={setTrackName} platform={leagueType} required />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-primary px-3 py-1.5 disabled:opacity-40"
          onClick={handleSave}
          disabled={!dirty || saving || !name.trim() || !trackName.trim()}
        >
          Save event
        </button>
        <Link to={`/events/${event.id}`} className="btn-secondary px-3 py-1.5">
          Results
        </Link>
        <button type="button" className="btn-danger-outline" onClick={handleDelete}>
          Delete event
        </button>
      </div>

      <div className="mt-4 border-t border-gb-border pt-3">
        <p className="section-label mb-2">Sessions</p>
        <div className="space-y-2">
          {event.sessions.map((session) => (
            <SessionRow key={session.id} session={session} reload={reload} />
          ))}
          {event.sessions.length === 0 && (
            <p className="text-sm text-gb-muted">No sessions.</p>
          )}
        </div>
        <AddSessionForm eventId={event.id} reload={reload} />
      </div>
    </div>
  )
}

interface SessionRowProps {
  session: SessionInfo
  reload: () => Promise<void> | void
}

function SessionRow({ session, reload }: SessionRowProps) {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [type, setType] = useState(session.type)
  const [startsAt, setStartsAt] = useState(toInputDateTime(session.startsAt))
  const [raceMode, setRaceMode] = useState<RaceMode>(session.lapCount ? 'laps' : 'duration')
  const [durationValue, setDurationValue] = useState(
    session.durationMinutes != null ? String(session.durationMinutes) : '',
  )
  const [lapValue, setLapValue] = useState(session.lapCount != null ? String(session.lapCount) : '')
  const [saving, setSaving] = useState(false)

  const initialMode: RaceMode = session.lapCount ? 'laps' : 'duration'
  const dirty =
    type !== session.type ||
    startsAt !== toInputDateTime(session.startsAt) ||
    raceMode !== initialMode ||
    durationValue !== (session.durationMinutes != null ? String(session.durationMinutes) : '') ||
    lapValue !== (session.lapCount != null ? String(session.lapCount) : '')

  function handleTypeChange(next: string) {
    setType(next)
    if (next !== 'RACE') {
      setRaceMode('duration')
      setLapValue('')
    }
  }

  async function handleSave() {
    const payload = buildSessionPayload(type, startsAt, durationValue, lapValue, raceMode)
    if ('error' in payload) {
      toast(payload.error, 'error')
      return
    }
    setSaving(true)
    try {
      await updateSession(session.id, payload)
      toast('Session updated.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update session.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete session?',
      message: `The ${formatSessionType(session.type)} session${session.hasResults ? ' and its results' : ''} will be permanently deleted.`,
      confirmLabel: 'Delete session',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteSession(session.id)
      toast('Session deleted.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete session.', 'error')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        className="input-field max-w-[10rem]"
        value={type}
        onChange={(e) => handleTypeChange(e.target.value)}
      >
        {SESSION_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="input-field max-w-[14rem]"
        value={startsAt}
        onChange={(e) => setStartsAt(e.target.value)}
      />
      {type === 'RACE' && (
        <select
          className="input-field max-w-[8rem]"
          value={raceMode}
          onChange={(e) => setRaceMode(e.target.value as RaceMode)}
        >
          <option value="duration">Timed</option>
          <option value="laps">Laps</option>
        </select>
      )}
      {type === 'RACE' && raceMode === 'laps' ? (
        <input
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Laps"
          className="input-field w-20"
          value={lapValue}
          onChange={(e) => setLapValue(e.target.value)}
          title="Number of laps"
        />
      ) : (
        <input
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Min"
          className="input-field w-20"
          value={durationValue}
          onChange={(e) => setDurationValue(e.target.value)}
          title="Duration in minutes"
        />
      )}
      {session.hasResults && (
        <span className="text-xs text-gb-pearl" title={formatSessionTime(session.startsAt)}>
          results
        </span>
      )}
      <button
        type="button"
        className="btn-primary px-3 py-1.5 disabled:opacity-40"
        onClick={handleSave}
        disabled={!dirty || saving}
      >
        Save
      </button>
      <button type="button" className="btn-danger-outline" onClick={handleDelete}>
        Delete
      </button>
    </div>
  )
}

interface AddSessionFormProps {
  eventId: number
  reload: () => Promise<void> | void
}

function AddSessionForm({ eventId, reload }: AddSessionFormProps) {
  const { toast } = useToast()
  const [type, setType] = useState(SESSION_TYPES[0].value)
  const [startsAt, setStartsAt] = useState('')
  const [raceMode, setRaceMode] = useState<RaceMode>('duration')
  const [durationValue, setDurationValue] = useState('')
  const [lapValue, setLapValue] = useState('')
  const [saving, setSaving] = useState(false)

  function handleTypeChange(next: string) {
    setType(next)
    if (next !== 'RACE') {
      setRaceMode('duration')
      setLapValue('')
    }
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    const payload = buildSessionPayload(type, startsAt, durationValue, lapValue, raceMode)
    if ('error' in payload) {
      toast(payload.error, 'error')
      return
    }
    setSaving(true)
    try {
      await addSession(eventId, payload)
      setStartsAt('')
      setDurationValue('')
      setLapValue('')
      toast('Session added.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not add session.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleAdd} className="mt-3 flex flex-wrap items-center gap-2">
      <select
        className="input-field max-w-[10rem]"
        value={type}
        onChange={(e) => handleTypeChange(e.target.value)}
      >
        {SESSION_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="input-field max-w-[14rem]"
        value={startsAt}
        onChange={(e) => setStartsAt(e.target.value)}
      />
      {type === 'RACE' && (
        <select
          className="input-field max-w-[8rem]"
          value={raceMode}
          onChange={(e) => setRaceMode(e.target.value as RaceMode)}
        >
          <option value="duration">Timed</option>
          <option value="laps">Laps</option>
        </select>
      )}
      {type === 'RACE' && raceMode === 'laps' ? (
        <input
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Laps"
          className="input-field w-20"
          value={lapValue}
          onChange={(e) => setLapValue(e.target.value)}
          title="Number of laps"
        />
      ) : (
        <input
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Min"
          className="input-field w-20"
          value={durationValue}
          onChange={(e) => setDurationValue(e.target.value)}
          title="Duration in minutes"
        />
      )}
      <button type="submit" disabled={saving} className="btn-secondary px-3 py-1.5 disabled:opacity-50">
        Add session
      </button>
    </form>
  )
}
