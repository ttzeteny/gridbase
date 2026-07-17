import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { DriverIdentity } from '../components/ui/DriverIdentity'
import { ApiError } from '../services/apiClient'
import {
  acceptInvite,
  declineInvite,
  dismissMessage,
  getMessages,
  markMessageRead,
  type LeagueMessage,
} from '../services/messageService'

export function MessagesPage() {
  const [messages, setMessages] = useState<LeagueMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  async function reload() {
    setMessages(await getMessages())
  }

  useEffect(() => {
    reload()
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Could not load messages.'),
      )
      .finally(() => setLoading(false))
  }, [])

  async function withBusy(id: number, fn: () => Promise<void>) {
    setBusyId(id)
    try {
      await fn()
      await reload()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Action failed.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <PageShell>
      <SectionHeader
        label="Inbox"
        title="Messages"
        description="League invites and application alerts."
      />

      {loading && <p className="text-sm text-gb-muted">Loading...</p>}
      {error && (
        <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {!loading && messages.length === 0 && (
        <div className="border border-dashed border-gb-border px-5 py-12 text-center text-gb-muted">
          No messages yet.
        </div>
      )}

      {messages.length > 0 && (
      <ul className="mt-2 divide-y divide-gb-border border border-gb-border">
        {messages.map((msg) => {
          const open = msg.status === 'UNREAD' || msg.status === 'READ'
          const isInvite = msg.type === 'LEAGUE_INVITE'
          const isApplication = msg.type === 'JOIN_APPLICATION'

          return (
            <li key={msg.id} className="bg-gb-surface px-5 py-4">
              <div className="flex items-start gap-3">
                <DriverIdentity name={msg.fromUsername} imageUrl={msg.fromAvatarUrl} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gb-text">
                    {isInvite && (
                      <>
                        Invited you to{' '}
                        <Link
                          to={`/leagues/${msg.leagueId}`}
                          className="text-gb-accent hover:text-gb-accent-hover"
                        >
                          {msg.leagueName}
                        </Link>
                      </>
                    )}
                    {isApplication && (
                      <>
                        Applied to join{' '}
                        <Link
                          to={`/leagues/${msg.leagueId}`}
                          className="text-gb-accent hover:text-gb-accent-hover"
                        >
                          {msg.leagueName}
                        </Link>
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-gb-muted">
                    {new Date(msg.createdAt).toLocaleString()} · {msg.status}
                  </p>

                  {open && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {msg.status === 'UNREAD' && (
                        <button
                          type="button"
                          disabled={busyId === msg.id}
                          className="btn-ghost"
                          onClick={() =>
                            withBusy(msg.id, async () => {
                              await markMessageRead(msg.id)
                            })
                          }
                        >
                          Mark read
                        </button>
                      )}
                      {isInvite && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            className="btn-primary px-3 py-1.5"
                            onClick={() =>
                              withBusy(msg.id, async () => {
                                await acceptInvite(msg.id)
                              })
                            }
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            className="btn-secondary px-3 py-1.5"
                            onClick={() =>
                              withBusy(msg.id, async () => {
                                await declineInvite(msg.id)
                              })
                            }
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {isApplication && (
                        <>
                          <Link
                            to={`/leagues/${msg.leagueId}`}
                            className="btn-primary px-3 py-1.5"
                          >
                            Review
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === msg.id}
                            className="btn-secondary px-3 py-1.5"
                            onClick={() =>
                              withBusy(msg.id, async () => {
                                await dismissMessage(msg.id)
                              })
                            }
                          >
                            Dismiss
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      )}
    </PageShell>
  )
}
