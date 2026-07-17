import { useState, type ReactNode } from 'react'

interface EditableModuleProps {
  label?: string
  title: string
  description?: string
  canEdit?: boolean
  editLabel?: string
  doneLabel?: string
  /** Extra controls rendered next to the Edit toggle (e.g. Delete league). */
  headerAction?: ReactNode
  children: (editing: boolean) => ReactNode
}

export function EditableModule({
  label,
  title,
  description,
  canEdit = false,
  editLabel = 'Edit',
  doneLabel = 'Done',
  headerAction,
  children,
}: EditableModuleProps) {
  const [editing, setEditing] = useState(false)
  const isEditing = canEdit && editing

  return (
    <section className="rounded-sm border border-gb-border bg-gb-surface">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-gb-border px-5 py-4">
        <div>
          {label && <p className="section-label mb-1">{label}</p>}
          <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-gb-text">
            {title}
          </h2>
          {description && <p className="mt-1 text-sm text-gb-muted">{description}</p>}
        </div>
        {canEdit && (
          <div className="flex items-center gap-2">
            {headerAction}
            <button
              type="button"
              className={isEditing ? 'btn-primary px-3 py-1.5' : 'btn-secondary px-3 py-1.5'}
              onClick={() => setEditing((v) => !v)}
            >
              {isEditing ? doneLabel : editLabel}
            </button>
          </div>
        )}
      </header>
      <div className="p-5">{children(isEditing)}</div>
    </section>
  )
}
