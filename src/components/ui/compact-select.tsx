"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// The small flat select inside Airtable's builders (filter, sort, group). MEASURED 31 Dec 2026: 28px high, white, 1px hairline, 3px
// radius, 8px padding, 16px chevron. Its list: 186px or the select's width, 12px padding, 3px radius, small shadow, an optional 32px
// find box with a hairline, 36px rows with a grey highlight. variant="cell" has no border: for a part of a joined row.
// For a field on a form or record page use select-field.tsx.
export type CompactOption = { value: string; label: React.ReactNode; /** Plain text to search and announce; needed when label isn't a string. */ text?: string; icon?: React.ReactNode }

const textOf = (o: CompactOption) => o.text ?? (typeof o.label === "string" ? o.label : o.value)

function CompactSelect({
  options, value, onValueChange, placeholder, searchPlaceholder, variant = "default", showIcon = true, display, keepOpen, className, contentClassName, "aria-label": label,
}: {
  options: CompactOption[]
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  /** Shows the find box with this text. */
  searchPlaceholder?: string
  variant?: "default" | "cell"
  /** Show the chosen option's icon in the select itself. */
  showIcon?: boolean
  /** Shown in the select instead of the chosen option, for example several pills. */
  display?: React.ReactNode
  /** Stay open after a pick, to choose several. */
  keepOpen?: boolean
  className?: string
  contentClassName?: string
  "aria-label": string
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const id = React.useId()
  const list = React.useRef<HTMLDivElement>(null)
  const chosen = options.find((o) => o.value === value)
  const shown = options.filter((o) => textOf(o).toLowerCase().includes(query.trim().toLowerCase()))
  const pick = (v: string) => { onValueChange(v); if (!keepOpen) setOpen(false) }
  const go = (i: number) => {
    const n = Math.max(0, Math.min(i, shown.length - 1))
    setActive(n)
    list.current?.children[n]?.scrollIntoView({ block: "nearest" })
  }
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); go(active + 1) }
    if (e.key === "ArrowUp") { e.preventDefault(); go(active - 1) }
    if (e.key === "Enter" && shown[active]) { e.preventDefault(); pick(shown[active].value) }
  }
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpen(o); setQuery(""); setActive(Math.max(0, options.findIndex((x) => x.value === value))) }}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-label={label}
          data-slot="compact-select"
          className={cn(
            "flex min-w-0 cursor-pointer items-center gap-1 px-2 text-left text-body leading-[18px] text-ink outline-none focus-visible:shadow-focus",
            variant === "default" ? "h-7 rounded-chip border border-hairline bg-canvas" : "h-full hover:bg-hover",
            className
          )}
        >
          {showIcon && chosen?.icon && <span className="shrink-0 [&_svg]:size-4">{chosen.icon}</span>}
          <span className={cn("min-w-0 flex-1 truncate", !chosen && !display && "text-ink-muted")}>{display ?? chosen?.label ?? placeholder}</span>
          <CaretDownIcon className="size-3.5 shrink-0" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onOpenAutoFocus={(e) => { e.preventDefault(); (searchPlaceholder ? (e.currentTarget as HTMLElement).querySelector("input") : list.current)?.focus() }}
          className={cn("z-50 flex max-h-[min(320px,var(--radix-popover-content-available-height))] w-[var(--radix-popover-trigger-width)] min-w-[186px] flex-col rounded-chip bg-canvas p-3 text-body leading-[18px] text-ink shadow-popover outline-none animate-popup-in", contentClassName)}
        >
          {searchPlaceholder && (
            <input
              value={query}
              aria-label={searchPlaceholder}
              aria-controls={id}
              placeholder={searchPlaceholder}
              onChange={(e) => { setQuery(e.target.value); setActive(0) }}
              onKeyDown={keys}
              className="mb-2 h-8 shrink-0 border-b border-hairline bg-transparent px-2 outline-none placeholder:text-ink-muted"
            />
          )}
          <div ref={list} id={id} role="listbox" aria-label={label} tabIndex={-1} onKeyDown={searchPlaceholder ? undefined : keys} className="min-h-0 overflow-y-auto outline-none">
            {shown.map((o, i) => (
              <div
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o.value)}
                className={cn("flex h-9 cursor-pointer items-center gap-1 rounded-chip px-2 [&_svg]:size-4 [&_svg]:shrink-0", i === active && "bg-hover")}
              >
                {o.icon}
                <span className="min-w-0 truncate">{o.label}</span>
              </div>
            ))}
            {shown.length === 0 && <div className="p-2 text-ink-muted">No results</div>}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { CompactSelect }
