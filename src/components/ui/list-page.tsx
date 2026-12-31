"use client"

import * as React from "react"
import { cn } from "../../lib/utils"

// Interface list page shell. MEASURED on native list pages: a utilities row (28px controls, 16px above and below) with
// tabs or filters left and tools right, a hairline, the scrolling list, then the "19 records" line.
// Tabs: 24px apart, active 600 ink with a 2px ink underline on the divider, inactive 400 muted.
function ListPage({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="list-page" className={cn("flex h-full w-full min-w-0 flex-col overflow-hidden bg-canvas text-body text-ink", className)} {...props} />
}

function ListPageToolbar({ left, right, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & { left?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div data-slot="list-page-toolbar" className={cn("flex min-h-[61px] shrink-0 flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-hairline px-6 pt-4", className)} {...props}>
      <div className="flex max-w-full flex-wrap items-center gap-3">{left}</div>
      {/* Moves to a second row when both sides don't fit. */}
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 pb-4">{right}</div>
    </div>
  )
}

function ListPageTabs<T extends string>({
  tabs, value, onValueChange, label = "Views", className,
}: { tabs: { id: T; label: string }[]; value: T; onValueChange: (id: T) => void; label?: string; className?: string }) {
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const move = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = tabs[(i + step + tabs.length) % tabs.length]
    onValueChange(next.id)
    refs.current[next.id]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} data-slot="list-page-tabs" className={cn("-mt-4 -mb-px flex h-[61px] shrink-0 items-end gap-6", className)}>
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => { refs.current[t.id] = el }}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          tabIndex={value === t.id ? 0 : -1}
          onClick={() => onValueChange(t.id)}
          onKeyDown={(e) => move(e, i)}
          className={cn(
            "flex h-11 items-start border-b-2 px-0.5 whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
            value === t.id ? "border-ink font-semibold text-ink" : "border-transparent text-ink-muted hover:text-ink"
          )}
        >
          <span className="flex h-7 items-center">{t.label}</span>
        </button>
      ))}
    </div>
  )
}

/** Scrolling area. `frozen` is for grouped DataLists: the first column stays put, with a soft shadow once scrolled sideways. */
function ListPageBody({ frozen, className, children, ...props }: React.ComponentProps<"div"> & { frozen?: boolean }) {
  const [scrolled, setScrolled] = React.useState(false)
  if (!frozen) {
    return <div data-slot="list-page-body" className={cn("min-h-0 flex-1 overflow-auto px-6 pt-4", className)} {...props}>{children}</div>
  }
  return (
    <div data-slot="list-page-body" data-frozen-body className={cn("relative min-h-0 flex-1", className)} {...props}>
      <div className="h-full overflow-auto pb-4" onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>{children}</div>
      <div aria-hidden className={cn("pointer-events-none absolute inset-y-0 left-[var(--list-frozen)] z-[4] w-1 bg-black/5 transition-opacity duration-200", scrolled ? "opacity-100" : "opacity-0")} />
    </div>
  )
}

/** "19 records" line at the bottom. */
function ListPageCount({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="list-page-count" aria-live="polite" className={cn("shrink-0 px-6 py-2 text-[11px] leading-[18px] tabular-nums", className)} {...props} />
}

function ListPageEmpty({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="list-page-empty" className={cn("px-2 py-4 text-ink-muted", className)} {...props} />
}

export { ListPage, ListPageToolbar, ListPageTabs, ListPageBody, ListPageCount, ListPageEmpty }
