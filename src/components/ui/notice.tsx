"use client"

import * as React from "react"
import { WarningIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Notice: a white box with a 3px coloured bar, for a hint that changes with the form or a message after saving.
// Lighter than alert.tsx. IssueMarker and IssueNote flag a problem on a row and explain it underneath.
// GUESS: the red tint and ring of IssueNote.
const bars = { neutral: "bg-status-draft", info: "bg-alert-info", success: "bg-alert-success", warning: "bg-alert-warning", error: "bg-alert-error" } as const

function Notice({ tone = "info", title, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { tone?: keyof typeof bars; title: React.ReactNode }) {
  return (
    <div role="status" data-slot="notice" data-tone={tone} className={cn("flex gap-2.5 rounded-control bg-canvas p-3 text-body text-ink shadow-field", className)} {...props}>
      <span aria-hidden className={cn("w-[3px] shrink-0 rounded-full", bars[tone])} />
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 text-ink-muted">{children}</div>}
      </div>
    </div>
  )
}

/** Red "2 failed" next to a record name. */
function IssueMarker({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="issue-marker" className={cn("inline-flex shrink-0 items-center gap-1 text-body font-medium text-choice-red-dark1", className)} {...props}>
      <WarningIcon aria-hidden className="size-3.5" />{children}
    </span>
  )
}

/** The reason, in a tinted box under the row. */
function IssueNote({ title, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode }) {
  return (
    <div data-slot="issue-note" className={cn("flex items-start gap-2 rounded-control bg-danger/[0.06] px-3 py-2 text-body text-ink ring-1 ring-danger/20 ring-inset", className)} {...props}>
      <WarningIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-choice-red-dark1" />
      <span className="min-w-0 break-words"><span className="mr-1.5 font-medium">{title}</span>{children}</span>
    </div>
  )
}

export { Notice, IssueMarker, IssueNote }
