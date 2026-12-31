"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"
import { Calendar } from "./calendar"
import { cn } from "../../lib/utils"

// Date FIELD. MEASURED on Airtable's own field (22 Dec 2026): the 32px input with a 16px chevron, the date without leading
// zeros (30/1/2026), placeholder dd/mm/yyyy. Clicking the field opens the calendar 2px below it: 4px radius, large shadow, no
// animation, a muted "Today" at the right. Saves on a picked day, Enter, or leaving the field; text that isn't a date
// goes back to the saved value.
type Format = "friendly" | "local" | "us" | "european" | "iso"

function formatDate(d: Date | undefined, f: Format) {
  if (!d) return ""
  const dd = String(d.getDate()).padStart(2, "0"), mm = String(d.getMonth() + 1).padStart(2, "0"), y = d.getFullYear()
  if (f === "us") return `${d.getMonth() + 1}/${d.getDate()}/${y}`
  if (f === "european") return `${d.getDate()}/${d.getMonth() + 1}/${y}`
  if (f === "friendly") return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) // January 21, 2027
  if (f === "iso") return `${y}-${mm}-${dd}`
  return d.toLocaleDateString()
}

/** undefined = cleared, null = not a date. The year is optional, and "/", "-", "." or a space may separate the parts. */
function parseDate(s: string, f: Format): Date | undefined | null {
  const t = s.trim()
  if (!t) return undefined
  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  const dmy = t.match(/^(\d{1,2})[/\-. ](\d{1,2})(?:[/\-. ](\d{4}|\d{2}))?$/)
  if (!iso && !dmy) {
    const d = f === "local" || f === "friendly" ? new Date(t) : null
    return d && !isNaN(+d) ? d : null
  }
  const [y, m, d] = iso
    ? [+iso[1], +iso[2], +iso[3]]
    : [
        dmy![3] ? +dmy![3] + (dmy![3].length === 2 ? 2000 : 0) : new Date().getFullYear(),
        f === "us" ? +dmy![1] : +dmy![2],
        f === "us" ? +dmy![2] : +dmy![1],
      ]
  const date = new Date(y, m - 1, d)
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null
}

function DateField({
  value, onValueChange, format = "european", placeholder, disabled, className, id,
}: { value?: Date; onValueChange: (d: Date | undefined) => void; format?: Format; placeholder?: string; disabled?: boolean; className?: string; id?: string }) {
  const field = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  // Null = not being typed in: the field then follows the value.
  const [draft, setDraft] = React.useState<string | null>(null)
  const typed = draft === null ? null : parseDate(draft, format)
  const shown = typed === null ? value : typed
  const [month, setMonth] = React.useState(() => value ?? new Date())
  const show = () => { if (!open) { setMonth(shown ?? new Date()); setOpen(true) } }
  const commit = (d: Date | undefined) => {
    setDraft(null)
    setOpen(false)
    if (d?.toDateString() !== value?.toDateString()) onValueChange(d)
  }
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { if (!o) { setDraft(null); setOpen(false) } }}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={field}
          data-slot="date-field"
          className={cn(
            "flex h-8 w-full items-center rounded-control bg-canvas px-2 shadow-field transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus-within:shadow-focus hover:focus-within:shadow-focus",
            disabled && "pointer-events-none opacity-40",
            className
          )}
        >
          <input
            id={id}
            autoComplete="off"
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={disabled}
            value={draft ?? formatDate(value, format)}
            placeholder={placeholder ?? (format === "friendly" ? "mmmm d, yyyy" : format === "iso" ? "yyyy-mm-dd" : format === "us" ? "mm/dd/yyyy" : "dd/mm/yyyy")}
            onFocus={show}
            onClick={show}
            onChange={(e) => {
              setDraft(e.target.value)
              const d = parseDate(e.target.value, format)
              if (d) setMonth(d)
              setOpen(true)
            }}
            onBlur={() => commit(shown)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(shown) } }}
            className="h-full min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-ink-placeholder"
          />
          <CaretDownIcon aria-hidden className="pointer-events-none mr-px size-3.5 shrink-0 text-ink-placeholder" />
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        {/* Focus stays in the field while the calendar is open, so a click in the calendar doesn't save too early. */}
        <PopoverPrimitive.Content
          align="start"
          sideOffset={2}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onInteractOutside={(e) => { if (field.current?.contains(e.target as Node)) e.preventDefault() }}
          className="relative z-50 overflow-hidden rounded-xs bg-canvas shadow-popover-lg outline-none"
        >
          <Calendar mode="single" selected={shown} month={month} onMonthChange={setMonth} onDayClick={(d) => commit(d)} />
          <button type="button" tabIndex={-1} onClick={() => commit(new Date())} className="absolute top-[13px] right-10 h-5 cursor-pointer rounded-chip text-body text-ink-muted outline-none hover:text-ink">Today</button>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { DateField }
