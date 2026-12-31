"use client"

import * as React from "react"
import { LinkChip } from "./link-chip"
import { cn } from "../../lib/utils"

// Linked records on a record page: wrapping chips that open their record, with the rest behind "+3 more".
function ChipList({
  items, max = 8, onOpen, className, ...props
}: Omit<React.ComponentProps<"span">, "children"> & { items: { id: string; name: string }[]; max?: number; onOpen?: (id: string) => void }) {
  const [all, setAll] = React.useState(false)
  if (items.length === 0) return <span data-slot="chip-list" className="text-ink-muted">–</span>
  const extra = items.length - max
  return (
    <span data-slot="chip-list" className={cn("flex flex-wrap gap-1.5", className)} {...props}>
      {(all ? items : items.slice(0, max)).map((it) => (
        <LinkChip key={it.id} onOpen={onOpen && (() => onOpen(it.id))}>{it.name || "Unnamed record"}</LinkChip>
      ))}
      {extra > 0 && (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="h-[22px] rounded-chip px-1.5 text-body text-focus outline-none hover:bg-hover focus-visible:shadow-focus">
          {all ? "Show less" : `+${extra} more`}
        </button>
      )}
    </span>
  )
}

export { ChipList }
