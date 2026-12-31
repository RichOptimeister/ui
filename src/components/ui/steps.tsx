"use client"

import * as React from "react"
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Horizontal step indicator for multi-step dialogs: "1 Items > 2 Check > 3 Shipment".
// For a vertical history of statuses use status-stepper.tsx.
// GUESS: no Airtable original. 20px dots, done = focus blue, current = ink, next = stack-header grey.
function Steps({ steps, current, className, ...props }: React.ComponentProps<"ol"> & { steps: string[]; /** 1-based. */ current: number }) {
  return (
    <ol data-slot="steps" className={cn("flex flex-wrap items-center gap-2 text-body", className)} {...props}>
      {steps.map((s, i) => {
        const n = i + 1, done = n < current, now = n === current
        return (
          <li key={s} aria-current={now ? "step" : undefined} className={cn("flex items-center gap-2", now ? "font-medium text-ink" : "text-ink-muted")}>
            <span className={cn("grid size-5 place-content-center rounded-full text-[11px] leading-none", done ? "bg-focus text-on-dark" : now ? "bg-ink text-on-dark" : "bg-stack-header")}>
              {done ? <><CheckIcon size={12} weight="bold" aria-hidden /><span className="sr-only">Done</span></> : n}
            </span>
            {s}
            {n < steps.length && <CaretRightIcon aria-hidden className="size-4 text-ink-placeholder" />}
          </li>
        )
      })}
    </ol>
  )
}

export { Steps }
