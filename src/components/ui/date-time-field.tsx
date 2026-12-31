"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"
import { DateField } from "./date-field"
import { cn } from "../../lib/utils"

// Date and time in one box. MEASURED 31 Dec 2026: 32px high, up to 302px wide: the date (174px, "mmmm d, yyyy") and the time ("hh:mm"),
// each with a chevron. The time opens a list of half hours: 88px wide, 34px rows, a grey first row. You can type any time as well.
// A picked date without a time starts at 00:00; clearing the date clears both.
const pad = (n: number) => String(n).padStart(2, "0")
const showTime = (d: Date, clock: 12 | 24) => clock === 24 ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : `${d.getHours() % 12 || 12}:${pad(d.getMinutes())}${d.getHours() < 12 ? "am" : "pm"}`

/** Minutes since midnight, or null. Reads 9, 930, 9:30, 9.30pm. */
function parseTime(s: string): number | null {
  const m = s.trim().toLowerCase().match(/^(\d{1,2})[:.]?(\d{2})?\s*(am|pm|a|p)?$/)
  if (!m) return null
  let h = +m[1]
  if (m[3] && (h < 1 || h > 12)) return null
  if (m[3]) h = (h % 12) + (m[3][0] === "p" ? 12 : 0)
  const min = +(m[2] ?? 0)
  return h < 24 && min < 60 ? h * 60 + min : null
}

/** Just the time, for a part of a larger box. */
function TimeInput({ value, onValueChange, clock = 24, step = 30, disabled, className, "aria-label": label = "Time" }: {
  value?: Date; /** Minutes since midnight. */ onValueChange: (minutes: number) => void; clock?: 12 | 24; /** Minutes between the rows. */ step?: number; disabled?: boolean; className?: string; "aria-label"?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<string | null>(null)
  const [active, setActive] = React.useState(0)
  const times = React.useMemo(() => Array.from({ length: Math.ceil(1440 / step) }, (_, i) => i * step), [step])
  const text = (min: number) => showTime(new Date(2000, 0, 1, 0, min), clock)
  const go = (i: number) => { const n = Math.max(0, Math.min(i, times.length - 1)); setActive(n); requestAnimationFrame(() => list.current?.children[n]?.scrollIntoView({ block: "nearest" })) }
  const show = () => { if (open) return; setOpen(true); go(value ? Math.round((value.getHours() * 60 + value.getMinutes()) / step) : 0) }
  const commit = (min: number | null) => { setDraft(null); setOpen(false); if (min !== null) onValueChange(min) }
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { if (!o) { setOpen(false); setDraft(null) } }}>
      <PopoverPrimitive.Anchor asChild>
        <div ref={box} className={cn("flex h-8 min-w-0 items-center px-2", className)}>
          <input
            role="combobox" aria-label={label} aria-expanded={open} aria-controls={id} autoComplete="off" disabled={disabled}
            value={draft ?? (value ? showTime(value, clock) : "")} placeholder="hh:mm" onFocus={show} onClick={show}
            onChange={(e) => { setDraft(e.target.value); setOpen(true); const m = parseTime(e.target.value); if (m !== null) go(Math.floor(m / step)) }}
            onBlur={() => commit(draft === null ? null : parseTime(draft))}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (open) { setDraft(null); go(active + (e.key === "ArrowDown" ? 1 : -1)) } else show() }
              if (e.key === "Enter" && open) { e.preventDefault(); commit(draft === null ? times[active] : parseTime(draft)) }
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-ink-placeholder"
          />
          <CaretDownIcon aria-hidden className="pointer-events-none size-3.5 shrink-0 text-ink-placeholder" />
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start" sideOffset={0} onOpenAutoFocus={(e) => e.preventDefault()} onCloseAutoFocus={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}
          onInteractOutside={(e) => { if (box.current?.contains(e.target as Node)) e.preventDefault() }}
          className="z-50 max-h-[246px] w-[102px] overflow-y-auto rounded-chip bg-canvas py-3 pr-1 pl-3 text-body shadow-popover-lg outline-none"
        >
          <div ref={list} id={id} role="listbox" aria-label={label}>
            {times.map((m, i) => <div key={m} role="option" aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => commit(m)} className="flex h-[34px] cursor-pointer items-center rounded-chip px-2 tabular-nums aria-selected:bg-menu-hover">{text(m)}</div>)}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

function DateTimeField({
  value, onValueChange, format = "friendly", clock = 24, step, disabled, className, id,
}: { value?: Date; onValueChange: (d: Date | undefined) => void; format?: React.ComponentProps<typeof DateField>["format"]; clock?: 12 | 24; step?: number; disabled?: boolean; className?: string; id?: string }) {
  const at = (day: Date, minutes: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes)
  return (
    <div data-slot="date-time-field" className={cn("flex h-8 w-full max-w-[302px] items-center rounded-control bg-canvas shadow-field transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus-within:shadow-focus hover:focus-within:shadow-focus", disabled && "pointer-events-none opacity-40", className)}>
      <DateField
        id={id} value={value} format={format} disabled={disabled} className="w-[196px] shrink bg-transparent shadow-none hover:shadow-none focus-within:shadow-none hover:focus-within:shadow-none"
        onValueChange={(d) => onValueChange(d && at(d, value ? value.getHours() * 60 + value.getMinutes() : 0))}
      />
      <TimeInput value={value} clock={clock} step={step} disabled={disabled} className="flex-1 pl-1" onValueChange={(m) => onValueChange(at(value ?? new Date(), m))} />
    </div>
  )
}

export { DateTimeField, TimeInput }
