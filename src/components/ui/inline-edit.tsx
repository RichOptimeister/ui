"use client"

import * as React from "react"
import { cn } from "../../lib/utils"

// Text that is edited in place and saves when you leave it, as on Airtable record pages. While nobody is typing the
// field follows `value`. When `onSave` rejects, the typed text stays and the error shows under it. Escape undoes.
type SaveHandler = (text: string) => void | Promise<void>

function useDraft(value: string, onSave: SaveHandler | undefined, trim: boolean) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const [error, setError] = React.useState("")
  const save = async () => {
    if (draft === null) return
    const next = trim ? draft.trim() : draft
    if (next === value || !onSave) { setDraft(null); setError(""); return }
    try {
      await onSave(next)
      // Keep anything typed while the save was running.
      setDraft((now) => (now === draft ? null : now))
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }
  const undo = () => { setDraft(null); setError("") }
  return { draft, setDraft, error, save, undo }
}

const SaveError = ({ children }: { children: string }) => <span role="alert" className="mt-1 block text-body font-normal text-danger">Saving failed: {children}</span>

/** Page title you can click and edit. Enter saves. Without `onSave` it is plain text. */
function InlineTitle({ value, onSave, label, placeholder = "Add a name", className }: {
  value: string; onSave?: SaveHandler; /** For screen readers, e.g. "Project name". */ label: string; placeholder?: string; className?: string
}) {
  const { draft, setDraft, error, save, undo } = useDraft(value, onSave, true)
  if (!onSave) return <span data-slot="inline-title" className={className}>{value}</span>
  return (
    <>
      <input
        data-slot="inline-title"
        aria-label={label}
        aria-invalid={!!error || undefined}
        placeholder={placeholder}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void save()}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur()
          if (e.key === "Escape" && draft !== null) { e.stopPropagation(); undo() }
        }}
        className={cn(
          "-ml-2 block h-[46px] w-full rounded-control bg-transparent px-2 text-page-heading text-ink outline-none",
          "transition-shadow duration-[85ms] ease-in placeholder:text-ink-placeholder hover:shadow-field focus-visible:shadow-focus",
          className
        )}
      />
      {error && <SaveError>{error}</SaveError>}
    </>
  )
}

/** Long text field. Without `onSave` it is a read-only box. */
function LongTextField({ value, onSave, className, ...props }: Omit<React.ComponentProps<"textarea">, "value" | "onChange" | "onBlur"> & { value: string; onSave?: SaveHandler }) {
  const { draft, setDraft, error, save, undo } = useDraft(value, onSave, false)
  return (
    <>
      <textarea
        data-slot="long-text-field"
        aria-invalid={!!error || undefined}
        readOnly={!onSave}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void save()}
        onKeyDown={(e) => { if (e.key === "Escape" && draft !== null) { e.stopPropagation(); undo() } }}
        className={cn(
          "block min-h-[72px] w-full resize-none rounded-control bg-canvas px-2 py-1.5 text-body text-ink shadow-field outline-none",
          "transition-shadow duration-[85ms] ease-in placeholder:text-ink-placeholder focus-visible:shadow-focus",
          onSave && "hover:shadow-field-hover",
          className
        )}
        {...props}
      />
      {error && <SaveError>{error}</SaveError>}
    </>
  )
}

export { InlineTitle, LongTextField }
