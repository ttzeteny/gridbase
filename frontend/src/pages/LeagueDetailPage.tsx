import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { LeagueTypeBadge } from '../components/ui/LeagueTypeBadge'
import { SectionHeader } from '../components/ui/SectionHeader'
import { OverviewModule } from '../components/league/OverviewModule'
import { ScoringModule } from '../components/league/ScoringModule'
import { StandingsModule } from '../components/league/StandingsModule'
import { RosterModule } from '../components/league/RosterModule'
import {
  SeasonManagePanel,
  sortSeasonsNewestFirst,
} from '../components/league/SeasonManagePanel'
import { EventsModule } from '../components/league/EventsModule'
import { useAuth } from '../context/AuthContext'
import { assetUrl } from '../utils/apiBase'
import { useToast } from '../components/ui/Toast'
import { ApiError } from '../services/apiClient'
import {
  getApplications,
  getLeague,
  getLeagueMembers,
  joinLeague,
  type League,
  type LeagueMember,
} from '../services/leagueService'
import { getEvents, getSeasons, type EventDetail, type Season } from '../services/eventService'

export function LeagueDetailPage() {
  const { leagueId } = useParams()
  const id = Number(leagueId)
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [league, setLeague] = useState<League | null>(null)
  const [members, setMembers] = useState<LeagueMember[]>([])
  const [applications, setApplications] = useState<LeagueMember[]>([])
  const [seasons, setSeasons] = useState<Season[]>([])
  const [eventsBySeason, setEventsBySeason] = useState<Record<number, EventDetail[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const [seasonFilter, setSeasonFilter] = useState<'ALL' | number>('ALL')
  const [standingsSeasonFilter, setStandingsSeasonFilter] = useState<'ALL' | number>('ALL')
  const [managingSeasons, setManagingSeasons] = useState(false)

  async function load() {
    const [leagueData, memberData, seasonData] = await Promise.all([
      getLeague(id),
      getLeagueMembers(id),
      getSeasons(id),
    ])
    setLeague(leagueData)
    setMembers(memberData)
    const sorted = sortSeasonsNewestFirst(seasonData)
    setSeasons(sorted)

    const eventEntries = await Promise.all(
      sorted.map(async (s) => [s.id, await getEvents(s.id)] as const),
    )
    setEventsBySeason(Object.fromEntries(eventEntries))

    const admin =
      !!user &&
      (leagueData.ownerId === user.id ||
        memberData.some((m) => m.userId === user.id && m.isAdmin && m.status === 'APPROVED'))
    if (admin) {
      try {
        setApplications(await getApplications(id))
      } catch (err) {
        // Soft-fail applications list; a true 401 already redirects via apiClient
        if (!(err instanceof ApiError && err.status === 401)) {
          setApplications([])
        }
      }
    } else {
      setApplications([])
    }
  }

  useEffect(() => {
    if (!Number.isFinite(id)) {
      setError('Invalid league')
      setLoading(false)
      return
    }
    setLoading(true)
    load()
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Could not load league.'))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id])

  useEffect(() => {
    if (seasonFilter !== 'ALL' && !seasons.some((s) => s.id === seasonFilter)) {
      setSeasonFilter('ALL')
    }
  }, [seasons, seasonFilter])

  useEffect(() => {
    if (
      standingsSeasonFilter !== 'ALL' &&
      !seasons.some((s) => s.id === standingsSeasonFilter)
    ) {
      setStandingsSeasonFilter('ALL')
    }
  }, [seasons, standingsSeasonFilter])

  const visibleSeasons = useMemo(
    () => (seasonFilter === 'ALL' ? seasons : seasons.filter((s) => s.id === seasonFilter)),
    [seasons, seasonFilter],
  )

  const visibleStandingsSeasons = useMemo(
    () =>
      standingsSeasonFilter === 'ALL'
        ? seasons
        : seasons.filter((s) => s.id === standingsSeasonFilter),
    [seasons, standingsSeasonFilter],
  )

  const isOwner = !!user && league?.ownerId === user.id
  const isAdmin =
    isOwner ||
    (!!user && members.some((m) => m.userId === user.id && m.isAdmin && m.status === 'APPROVED'))
  const isMember =
    isOwner ||
    (!!user && members.some((m) => m.userId === user.id && m.status === 'APPROVED'))

  async function handleJoin() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/leagues/${id}` } })
      return
    }
    setJoining(true)
    try {
      toast(await joinLeague(id), 'success')
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not apply.', 'error')
    } finally {
      setJoining(false)
    }
  }

  const coverUrl = league ? assetUrl(league.imageUrl) : undefined

  return (
    <PageShell wide>
      {loading && <p className="text-sm text-gb-muted">Loading...</p>}
      {error && (
        <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
          {error}
        </div>
      )}

      {league && (
        <div className="space-y-8">
          <section className="grid gap-6 sm:grid-cols-[minmax(0,22rem)_1fr] sm:items-start">
            <div className="aspect-video overflow-hidden rounded-[14px] bg-gb-elevated">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gb-elevated">
                  <p className="text-6xl font-medium text-gb-stone">
                    {league.name[0]?.toUpperCase()}
                  </p>
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LeagueTypeBadge type={league.type} customLabel={league.customTypeLabel} />
                {!league.isPublic && (
                  <span className="rounded-full bg-gb-elevated px-3 py-1 text-[13px] font-medium text-gb-muted">
                    Private
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper sm:text-[48px] sm:leading-[1]">
                {league.name}
              </h1>
              <p className="mt-2 text-sm text-gb-muted">
                Organised by {league.ownerUsername}
                {league.discordUrl && (
                  <>
                    {' · '}
                    <a
                      href={league.discordUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
                    >
                      Discord
                    </a>
                  </>
                )}
              </p>
              {league.description && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-gb-pearl">
                  {league.description}
                </p>
              )}
              {!isMember && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={handleJoin}
                    disabled={joining}
                    className="btn-primary disabled:opacity-50"
                  >
                    {joining
                      ? 'Sending...'
                      : isAuthenticated
                        ? 'Apply to join'
                        : 'Log in to apply'}
                  </button>
                </div>
              )}
            </div>
          </section>

          {isAdmin && (
            <>
              <OverviewModule
                league={league}
                canEdit={isAdmin}
                canDelete={isOwner}
                onChange={setLeague}
                onDeleted={() => navigate('/dashboard')}
              />
              <ScoringModule leagueId={id} canEdit={isAdmin} />
            </>
          )}

          <SectionHeader
            label="Calendar"
            title="Seasons & events"
            className="!mb-0"
            action={
              isAdmin ? (
                <button
                  type="button"
                  className="btn-secondary px-3 py-1.5"
                  onClick={() => setManagingSeasons((v) => !v)}
                >
                  {managingSeasons ? 'Done' : 'Manage seasons'}
                </button>
              ) : undefined
            }
          />

          {isAdmin && managingSeasons && (
            <SeasonManagePanel
              leagueId={id}
              seasons={seasons}
              eventsBySeason={eventsBySeason}
              reload={load}
            />
          )}

          {seasons.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-sm text-gb-muted" htmlFor="season-filter">
                Season
              </label>
              <select
                id="season-filter"
                className="input-field max-w-xs"
                value={seasonFilter === 'ALL' ? 'ALL' : String(seasonFilter)}
                onChange={(e) => {
                  const v = e.target.value
                  setSeasonFilter(v === 'ALL' ? 'ALL' : Number(v))
                }}
              >
                <option value="ALL">All seasons</option>
                {seasons.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {!s.isActive ? ' (inactive)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Only the season cards + Drivers share this row so their tops align */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="min-w-0 space-y-6">
              {seasons.length === 0 ? (
                <div className="rounded-[14px] bg-gb-surface px-5 py-10 text-center text-sm text-gb-muted">
                  No seasons yet.
                  {isAdmin && ' Use Manage seasons to add one.'}
                </div>
              ) : (
                visibleSeasons.map((season) => (
                  <EventsModule
                    key={season.id}
                    season={season}
                    events={eventsBySeason[season.id] ?? []}
                    canEdit={isAdmin}
                    reload={load}
                    leagueType={league.type}
                  />
                ))
              )}

              {seasons.length > 0 && (
                <>
                  <SectionHeader
                    label="Standings"
                    title="Championship standings"
                    className="!mb-0"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-sm text-gb-muted" htmlFor="standings-season-filter">
                      Season
                    </label>
                    <select
                      id="standings-season-filter"
                      className="input-field max-w-xs"
                      value={
                        standingsSeasonFilter === 'ALL'
                          ? 'ALL'
                          : String(standingsSeasonFilter)
                      }
                      onChange={(e) => {
                        const v = e.target.value
                        setStandingsSeasonFilter(v === 'ALL' ? 'ALL' : Number(v))
                      }}
                    >
                      <option value="ALL">All seasons</option>
                      {seasons.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                          {!s.isActive ? ' (inactive)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  {visibleStandingsSeasons.map((season) => (
                    <StandingsModule key={`standings-${season.id}`} season={season} />
                  ))}
                </>
              )}
            </div>

            <aside className="lg:sticky lg:top-6 lg:self-start">
              <RosterModule
                leagueId={id}
                ownerId={league.ownerId}
                members={members}
                applications={applications}
                canEdit={isAdmin}
                reload={load}
              />
            </aside>
          </div>
        </div>
      )}
    </PageShell>
  )
}
