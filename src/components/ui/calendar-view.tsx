"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { ArrowsOutSimpleIcon, CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, ListIcon, XIcon } from "@phosphor-icons/react"
import { Button } from "./button"
import { Calendar } from "./calendar"
import { CompactSelect } from "./compact-select"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { CalendarDay, CalendarEvent } from "./view-cards"
import { addDays, daysBetween, toDate, type FieldDef, type RecordData } from "../../lib/records"
import { cn } from "../../lib/utils"

// Calendar page. MEASURED 31 Dec 2026: month name 16px/600, 24px buttons with 11px text, centred weekday names, a grid with 5% lines
// that fills the page, 22px event bars 32px below the top of the day, 4px apart. Click an event for a small card with its fields.
export type CalendarRange = "month" | "twoWeeks" | "week"
const rangeNames: Record<CalendarRange, string> = { month: "Month", twoWeeks: "2 week", week: "Week" }

const small = "text-[11px] leading-5 font-normal"
const longDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

function CalendarView({
  records, startField, endField, titleField, colorField, defaultDate, weekStartsOn = 0, today = new Date(), renderEvent, onTitleChange, onOpen, onAdd, onSeeRecords, className,
}: {
  records: RecordData[]
  startField: FieldDef
  /** Makes events span several days. */
  endField?: FieldDef
  titleField: FieldDef
  /** A single select: each event gets its choice's colour. */
  colorField?: FieldDef
  defaultDate?: Date
  weekStartsOn?: 0 | 1
  today?: Date
  /** Fields inside the small event card. */
  renderEvent?: (record: RecordData) => React.ReactNode
  /** Makes the title in the event card a text box. */
  onTitleChange?: (id: string, title: string) => void
  /** Opens the full record, from the event card. */
  onOpen?: (id: string) => void
  /** Double click on a day. */
  onAdd?: (day: Date) => void
  /** Shows the "See records" button. */
  onSeeRecords?: () => void
  className?: string
}) {
  const [range, setRange] = React.useState<CalendarRange>("month")
  const [date, setDate] = React.useState(defaultDate ?? today)
  const [pick, setPick] = React.useState(false)
  const gridRef = React.useRef<HTMLDivElement>(null)
  const [rowHeight, setRowHeight] = React.useState(136)

  const startOfWeek = (d: Date) => addDays(d, -((d.getDay() - weekStartsOn + 7) % 7))
  const first = startOfWeek(range === "month" ? new Date(date.getFullYear(), date.getMonth(), 1) : date)
  const weeks = range === "week" ? 1 : range === "twoWeeks" ? 2 : Math.ceil((daysBetween(first, new Date(date.getFullYear(), date.getMonth() + 1, 0)) + 1) / 7)

  React.useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const o = new ResizeObserver(() => setRowHeight(el.clientHeight / weeks))
    o.observe(el)
    return () => o.disconnect()
  }, [weeks])
  const lanes = Math.max(1, Math.floor((rowHeight - 34) / 26))

  const events = records.flatMap((r) => {
    const start = toDate(r.fields[startField.id])
    if (!start) return []
    const end = (endField && toDate(r.fields[endField.id])) || start
    return [{ record: r, start, end: end < start ? start : end }]
  }).sort((a, b) => +a.start - +b.start || +b.end - +a.end)

  const step = (n: number) => setDate(range === "month" ? new Date(date.getFullYear(), date.getMonth() + n, 1) : addDays(date, n * (range === "week" ? 7 : 14)))
  const names = Array.from({ length: 7 }, (_, i) => addDays(first, i).toLocaleDateString("en-GB", { weekday: "short" }))

  return (
    <div data-slot="calendar-view" className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-canvas px-6 max-md:px-3 text-body text-ink", className)}>
      <div className="flex min-h-[60px] shrink-0 flex-wrap items-center gap-y-2 pt-4">
        <h2 aria-live="polite" className="mr-auto whitespace-nowrap text-[16px] leading-6 font-semibold" style={{ fontFamily: "inherit" }}>
          {date.toLocaleDateString("en-GB", { month: "long" })} <span className="font-normal">{date.getFullYear()}</span>
        </h2>
        <Button variant="ghost" size="sm" aria-label="Previous" className="w-8" onClick={() => step(-1)}><CaretLeftIcon className="size-3.5" /></Button>
        <Button variant="ghost" size="sm" aria-label="Next" className="mr-3 w-8" onClick={() => step(1)}><CaretRightIcon className="size-3.5" /></Button>
        <div className="flex gap-2">
          <Popover open={pick} onOpenChange={setPick}>
            <PopoverTrigger asChild><Button size="sm" aria-label="Go to a date" className="w-8"><CalendarBlankIcon /></Button></PopoverTrigger>
            <PopoverContent align="end" className="w-auto p-0"><Calendar mode="single" selected={date} defaultMonth={date} onDayClick={(d) => { setDate(d); setPick(false) }} /></PopoverContent>
          </Popover>
          <Button size="sm" className={small} onClick={() => setDate(today)}>Today</Button>
          <CompactSelect aria-label="Time shown" value={range} onValueChange={(v) => setRange(v as CalendarRange)} options={(Object.keys(rangeNames) as CalendarRange[]).map((v) => ({ value: v, label: rangeNames[v] }))} className={cn("h-6 rounded-control border-0 shadow-field", small)} />
          {onSeeRecords && <Button size="sm" className={small} onClick={onSeeRecords}>See records <ListIcon /></Button>}
        </div>
      </div>
      <div className="grid h-9 shrink-0 grid-cols-7 pt-0.5 text-center text-ink-muted">{names.map((n) => <span key={n}>{n}</span>)}</div>
      <div ref={gridRef} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-control border border-hairline">
        {Array.from({ length: weeks }, (_, w) => {
          const from = addDays(first, w * 7), to = addDays(from, 6)
          // Give each event the first free lane of this week.
          const taken: number[] = []
          const placed = events.filter((e) => e.start <= to && daysBetween(from, e.end) >= 0).map((e) => {
            const a = Math.max(0, daysBetween(from, e.start)), b = Math.min(6, daysBetween(from, e.end))
            let lane = taken.findIndex((end) => end < a)
            if (lane < 0) lane = taken.length
            taken[lane] = b
            return { ...e, a, b, lane }
          })
          // The last lane makes room for "+2 more" on days that have too many.
          const on = (i: number) => placed.filter((e) => e.a <= i && e.b >= i)
          const full = Array.from({ length: 7 }, (_, i) => on(i).some((e) => e.lane >= lanes))
          const hidden = (e: (typeof placed)[number]) => e.lane >= lanes || (e.lane === lanes - 1 && full.slice(e.a, e.b + 1).some(Boolean))
          return (
            <div key={w} className="relative grid min-h-0 flex-1 grid-cols-7">
              {Array.from({ length: 7 }, (_, i) => {
                const d = addDays(from, i)
                const more = on(i).filter(hidden)
                return (
                  <CalendarDay
                    key={i} day={d.getDate()} weekend={d.getDay() % 6 === 0} today={daysBetween(d, today) === 0} outside={range === "month" && d.getMonth() !== date.getMonth()}
                    aria-label={longDate(d)} className="min-h-0 last:border-r-0" onDoubleClick={onAdd && ((e) => { if (e.target === e.currentTarget) onAdd(d) })}
                  >
                    {more.length > 0 && (
                      <Popover>
                        <PopoverTrigger className="absolute z-10 cursor-pointer rounded-chip px-1 text-left text-[11px] leading-[22px] text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus" style={{ top: 32 + (lanes - 1) * 26, left: `calc(${i} * 100% / 7)` }}>+{more.length} more</PopoverTrigger>
                        <PopoverContent align="start" className="flex w-60 flex-col gap-1">
                          <div className="pb-1 font-medium">{longDate(d)}</div>
                          {on(i).map((e) => <EventCard key={e.record.id} {...{ titleField, colorField, renderEvent, onTitleChange, onOpen }} record={e.record} />)}
                        </PopoverContent>
                      </Popover>
                    )}
                  </CalendarDay>
                )
              })}
              {placed.filter((e) => !hidden(e)).map((e) => (
                <div key={e.record.id} className="absolute" style={{ top: 32 + e.lane * 26, left: `calc(${e.a} * 100% / 7 + 1px)`, width: `calc(${e.b - e.a + 1} * 100% / 7 - 2px)` }}>
                  <EventCard {...{ titleField, colorField, renderEvent, onTitleChange, onOpen }} record={e.record} before={e.start < from} after={daysBetween(to, e.end) > 0} />
                </div>
              ))}
            </div>
          )
        })}
      </div>
      <p aria-live="polite" className="h-14 shrink-0 px-2 pt-2 text-caption">{events.length} records</p>
    </div>
  )
}

// The event and its card. MEASURED: 434px, 6px radius, a #f2f4f8 bar with 24px buttons, 16px padding, labels left (112px).
function EventCard({ record, titleField, colorField, renderEvent, onTitleChange, onOpen, before, after }: {
  record: RecordData; titleField: FieldDef; colorField?: FieldDef; renderEvent?: (r: RecordData) => React.ReactNode; onTitleChange?: (id: string, title: string) => void; onOpen?: (id: string) => void; before?: boolean; after?: boolean
}) {
  const title = String(record.fields[titleField.id] ?? "") || "Unnamed record"
  const color = colorField ? (colorField.choices?.find((c) => c.id === record.fields[colorField.id])?.color ?? "grayLight2") : undefined
  const button = "grid size-6 cursor-pointer place-content-center rounded-chip outline-none hover:bg-hover focus-visible:shadow-focus"
  if (!renderEvent) return <CalendarEvent color={color} continuesBefore={before} continuesAfter={after} onClick={() => onOpen?.(record.id)}>{title}</CalendarEvent>
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild><CalendarEvent color={color} continuesBefore={before} continuesAfter={after}>{title}</CalendarEvent></PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content aria-label={title} sideOffset={8} onOpenAutoFocus={(e) => { const input = (e.currentTarget as HTMLElement).querySelector("input"); if (onTitleChange && input) { e.preventDefault(); input.focus(); input.setSelectionRange(input.value.length, input.value.length) } }} collisionPadding={8} className="z-50 w-[434px] max-w-[calc(100vw-16px)] overflow-hidden rounded-control bg-canvas text-body text-ink shadow-popover outline-none animate-popup-in">
          <div className="flex h-[45px] items-center justify-end gap-1 border-b border-black/5 bg-collaborator px-4">
            {onOpen && <PopoverPrimitive.Close aria-label="Open record" className={button} onClick={() => onOpen(record.id)}><ArrowsOutSimpleIcon className="size-4" /></PopoverPrimitive.Close>}
            <PopoverPrimitive.Close aria-label="Close" className={button}><XIcon className="size-4" /></PopoverPrimitive.Close>
          </div>
          <div className="max-h-[320px] overflow-y-auto p-4">
            <div className="mb-4 border-b border-black/5 pb-4 text-[15px] font-medium">{onTitleChange ? <Input aria-label={titleField.name} value={String(record.fields[titleField.id] ?? "")} onChange={(e) => onTitleChange(record.id, e.target.value)} className="font-medium" /> : title}</div>
            <div className="flex flex-col gap-4">{renderEvent(record)}</div>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

/** One field in the event card: a muted label at the left, the field at the right. */
function EventField({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return <div className="flex items-center"><span className="w-28 shrink-0 truncate pr-2 font-medium text-ink-muted">{label}</span><div className="min-w-0 flex-1">{children}</div></div>
}

export { CalendarView, EventField }
