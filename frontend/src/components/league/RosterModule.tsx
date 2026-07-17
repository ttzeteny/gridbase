import { useState, type FormEvent } from 'react'
import { EditableModule } from '../ui/EditableModule'
import { DriverIdentity } from '../ui/DriverIdentity'
import { NationalitySelect } from '../ui/NationalitySelect'
import { useToast } from '../ui/Toast'
import { useConfirm } from '../ui/ConfirmDialog'
import { ApiError } from '../../services/apiClient'
import {
  addGuest,
  approveApplication,
  inviteUser,
  rejectApplication,
  removeMember,
  updateMemberDriver,
  type LeagueMember,
} from '../../services/leagueService'

interface RosterModuleProps {
  leagueId: number
  ownerId?: number
  members: LeagueMember[]
  applications: LeagueMember[]
  canEdit: boolean
  reload: () => Promise<void> | void
}

export function RosterModule({
  leagueId,
  ownerId,
  members,
  applications,
  canEdit,
  reload,
}: RosterModuleProps) {
  const { toast } = useToast()
  const confirm = useConfirm()

  const [inviteQuery, setInviteQuery] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestNationality, setGuestNationality] = useState('')
  const [busy, setBusy] = useState(false)

  const drivers = members.filter((m) => m.isDriver)
  const organisers = members.filter((m) => !m.isDriver)

  function memberMeta(member: LeagueMember) {
    return (
      <>
        {member.isGuest && <span>guest</span>}
        {member.isAdmin && <span className="text-gb-accent">admin</span>}
        {!member.isDriver && <span>admin only</span>}
      </>
    )
  }

  async function handleApprove(membershipId: number) {
    try {
      await approveApplication(membershipId)
      toast('Application approved.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not approve.', 'error')
    }
  }

  async function handleReject(membershipId: number) {
    try {
      await rejectApplication(membershipId)
      toast('Application rejected.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not reject.', 'error')
    }
  }

  async function handleInvite(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await inviteUser(leagueId, inviteQuery.trim())
      setInviteQuery('')
      toast('Invite sent — they accept it in Messages.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Invite failed.', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleAddGuest(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await addGuest(leagueId, guestName.trim(), guestNationality)
      setGuestName('')
      setGuestNationality('')
      toast('Guest driver added.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not add guest.', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(member: LeagueMember) {
    const ok = await confirm({
      title: 'Remove driver?',
      message: `${member.displayName} will be removed from the roster along with any of their recorded results.`,
      confirmLabel: 'Remove driver',
      destructive: true,
    })
    if (!ok) return
    try {
      await removeMember(leagueId, member.id)
      toast('Driver removed.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not remove driver.', 'error')
    }
  }

  async function handleToggleOwnerDriver(member: LeagueMember) {
    const next = !member.isDriver
    try {
      await updateMemberDriver(leagueId, member.id, next)
      toast(next ? 'You are now on the driver grid.' : 'You are admin-only for this league.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update driver status.', 'error')
    }
  }

  function renderMemberRow(member: LeagueMember, editing: boolean) {
    const isOwnerMember = ownerId != null && member.userId === ownerId
    return (
      <li key={member.id} className="flex items-center justify-between gap-3 py-3">
        <DriverIdentity
          name={member.displayName}
          imageUrl={member.avatarUrl}
          nationality={member.nationality}
          meta={memberMeta(member)}
        />
        {editing && isOwnerMember && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs text-gb-muted">owner</span>
            <button
              type="button"
              className="btn-secondary px-3 py-1.5 text-xs"
              onClick={() => handleToggleOwnerDriver(member)}
            >
              {member.isDriver ? 'Admin only' : 'Join as driver'}
            </button>
          </div>
        )}
        {editing && !isOwnerMember && member.isDriver && (
          <button
            type="button"
            className="btn-danger-outline shrink-0"
            onClick={() => handleRemove(member)}
          >
            Remove
          </button>
        )}
      </li>
    )
  }

  return (
    <EditableModule
      label="Grid"
      title="Drivers"
      description={`${drivers.length} on the grid`}
      canEdit={canEdit}
    >
      {(editing) => (
        <div className="space-y-6">
          {editing && (
            <>
              <div>
                <p className="section-label mb-2">Pending applications</p>
                {applications.length === 0 ? (
                  <p className="text-sm text-gb-muted">No pending applications.</p>
                ) : (
                  <ul className="divide-y divide-gb-border">
                    {applications.map((app) => (
                      <li
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <DriverIdentity
                          name={app.displayName}
                          imageUrl={app.avatarUrl}
                          nationality={app.nationality}
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn-primary px-3 py-1.5"
                            onClick={() => handleApprove(app.id)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn-secondary px-3 py-1.5"
                            onClick={() => handleReject(app.id)}
                          >
                            Reject
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <form onSubmit={handleInvite} className="space-y-2">
                  <p className="section-label">Invite registered driver</p>
                  <input
                    className="input-field"
                    placeholder="Username or email"
                    value={inviteQuery}
                    onChange={(e) => setInviteQuery(e.target.value)}
                    required
                  />
                  <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">
                    Send invite
                  </button>
                </form>

                <form onSubmit={handleAddGuest} className="space-y-2">
                  <p className="section-label">Add guest driver</p>
                  <input
                    className="input-field"
                    placeholder="Display name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                  />
                  <NationalitySelect
                    value={guestNationality}
                    onChange={setGuestNationality}
                    required
                  />
                  <button type="submit" disabled={busy} className="btn-secondary disabled:opacity-50">
                    Add guest
                  </button>
                </form>
              </div>
            </>
          )}

          {organisers.length > 0 && (
            <div>
              <p className="section-label mb-2">Organisers</p>
              <ul className="divide-y divide-gb-border">
                {organisers.map((m) => renderMemberRow(m, editing))}
              </ul>
            </div>
          )}

          <div>
            {organisers.length > 0 && <p className="section-label mb-2">Drivers</p>}
            {drivers.length === 0 ? (
              <p className="text-sm text-gb-muted">No drivers yet.</p>
            ) : (
              <ul className="divide-y divide-gb-border">
                {drivers.map((m) => renderMemberRow(m, editing))}
              </ul>
            )}
          </div>
        </div>
      )}
    </EditableModule>
  )
}
