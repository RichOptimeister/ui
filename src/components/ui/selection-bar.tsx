"use client"

import * as React from "react"
import { Button } from "./button"
import { cn } from "../../lib/utils"

// Selection bar: shows above a list while rows are ticked. surface-subtle #f6f8fc fill, 6px radius,
// "N selected" (13px/500), ghost "Clear", one primary action on the right. Renders nothing at 0.
// GUESS: 40px height, 4px left / 6px right padding, fade-in on appear.
function SelectionBar({
  count,
  onClear,
  action,
  noun = "selected",
  clearLabel = "Clear",
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  count: number
  onClear?: () => void
  /** The one primary action, e.g. <Button variant="primary">Mark shipped</Button>. */
  action?: React.ReactNode
  noun?: string
  clearLabel?: string
}) {
  if (count <= 0) return null
  return (
    <div
      role="toolbar"
      aria-label="Selection"
      data-slot="selection-bar"
      className={cn("flex h-10 animate-fade-in items-center gap-2 rounded-control bg-surface-subtle pr-1.5 pl-3 text-body", className)}
      {...props}
    >
      <span className="font-medium tabular-nums" aria-live="polite">{count} {noun}</span>
      {onClear && <Button variant="ghost" onClick={onClear}>{clearLabel}</Button>}
      {children}
      {action && <div className="ml-auto flex items-center">{action}</div>}
    </div>
  )
}

export { SelectionBar }
