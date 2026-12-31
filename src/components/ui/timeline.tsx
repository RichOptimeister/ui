"use client"

import * as React from "react"
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon, ListIcon } from "@phosphor-icons/react"
import { Button } from "./button"
import { CellValue } from "./cell-value"
import { CompactSelect } from "./compact-select"
import { TimelineBar } from "./view-cards"
import { addDays, daysBetween, groupRecords, isEmptyValue, toDate, valueText, type FieldDef, type RecordData } from "../../lib/records"
import { cn } from "../../lib/utils"

// Timeline page, and with layout="gantt" the Gantt page. MEASURED 31 Dec 2026: a 96px date header, a 240px group column with 15px
// pills and a caret to fold a group, bars 56px (Gantt 32px) with 10px between them, a blue line for today with a dot in the
// header, and small arrows at the edge for bars that lie outside the view. Timeline packs bars that don't overlap on one row;
// Gantt gives every record its own row.
export type TimelineScale = "week" | "twoWeeks" | "month" | "quarter" | "year"
/** Days across the visible width. */
const scales: Record<TimelineScale, { label: string; days: number }> = {
  week: { label: "Week", days: 7 }, twoWeeks: { label: "2 week", days: 14 }, month: { label: "Month", days: 33 },
  quarter: { label: "Quarter", days: 105 }, year: { label: "Year", days: 366 },
}
const groupWidthFor = (width: number) => (width < 640 ? 128 : 240) // narrower on phones
const monthName = (d: Date, year = true) => d.toLocaleDateString("en-GB", { month: "long", ...(year && { year: "numeric" }) })

function Timeline({
  records, startField, endField, titleField, groupField, colorField, labelFields = [], layout = "timeline", defaultScale = "month", defaultDate, today = new Date(),
  onOpen, onSeeRecords, className,
}: {
  records: RecordData[]
  startField: FieldDef
  endField: FieldDef
  titleField: FieldDef
  groupField?: FieldDef
  colorField?: FieldDef
  /** Shown after the title: "Visitor survey · In review". */
  labelFields?: FieldDef[]
  layout?: "timeline" | "gantt"
  defaultScale?: TimelineScale
  /** The first day in view. Default: a week before today. */
  defaultDate?: Date
  today?: Date
  onOpen?: (id: string) => void
  onSeeRecords?: () => void
  className?: string
}) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(defaultScale)
  const [folded, setFolded] = React.useState<string[]>([])
  const [view, setView] = React.useState({ left: 0, width: 0, narrow: false })
  const groupWidth = view.narrow ? 128 : 240
  const barHeight = layout === "gantt" ? 32 : 56

  const items = records.flatMap((r) => {
    const start = toDate(r.fields[startField.id]), end = toDate(r.fields[endField.id])
    if (!start && !end) return []
    const a = start ?? end!, b = end ?? start!
    return [{ record: r, start: a, end: b < a ? a : b }]
  }).sort((x, y) => +x.start - +y.start)

  // The range drawn: all records and today, with room at both sides.
  const { origin, total } = React.useMemo(() => {
    const times = [today, ...(defaultDate ? [defaultDate] : []), ...items.flatMap((i) => [i.start, i.end])].map(Number)
    const pad = scales[scale].days
    const from = addDays(new Date(Math.min(...times)), -pad), to = addDays(new Date(Math.max(...times)), pad)
    return { origin: new Date(from.getFullYear(), from.getMonth(), 1), total: daysBetween(new Date(from.getFullYear(), from.getMonth(), 1), new Date(to.getFullYear(), to.getMonth() + 1, 1)) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, scale])

  const dayWidth = view.width ? Math.max(view.width / scales[scale].days, scales[scale].days <= 33 ? 20 : 0) : 0
  const x = (d: Date) => daysBetween(origin, d) * dayWidth
  const goTo = (d: Date, smooth = true) => scroller.current?.scrollTo({ left: x(d), behavior: smooth ? "smooth" : "instant" })

  React.useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    const o = new ResizeObserver(() => setView((v) => ({ ...v, width: el.clientWidth - (groupField ? groupWidthFor(el.clientWidth) : 0), narrow: el.clientWidth < 640 })))
    o.observe(el)
    return () => o.disconnect()
  }, [groupField])
  // Keep the same first day in view when the scale or the width changes.
  const firstDay = React.useRef(defaultDate ?? addDays(today, -7))
  React.useLayoutEffect(() => {
    if (dayWidth && scroller.current) { scroller.current.scrollLeft = daysBetween(origin, firstDay.current) * dayWidth }
  }, [dayWidth, origin])

  const groups = (groupField ? groupRecords(items.map((i) => i.record), { fieldId: groupField.id, descending: false }, [groupField]) : [{ key: "all", value: undefined, records: items.map((i) => i.record) }])
    .map((g) => {
      const ends: number[] = []
      const bars = items.filter((i) => g.records.includes(i.record)).map((i) => {
        const a = daysBetween(origin, i.start), b = daysBetween(origin, i.end) + 1
        let row = layout === "gantt" ? -1 : ends.findIndex((e) => e <= a)
        if (row < 0) row = ends.length
        ends[row] = b
        return { ...i, a, b, row }
      })
      return { ...g, bars, rows: ends.length }
    })

  const days = Array.from({ length: total }, (_, i) => addDays(origin, i))
  const byDay = scales[scale].days <= 33, byWeek = scale === "quarter"
  const majors = days.filter((d) => d.getDate() === 1 && (byDay || (byWeek ? d.getMonth() % 3 === 0 : d.getMonth() === 0)) || +d === +origin)
  const visible = (d: Date) => { const p = x(d); return p > view.left - 400 && p < view.left + view.width + 400 }
  const shift = (n: number) => goTo(addDays(origin, Math.round(view.left / dayWidth) + n * Math.round(scales[scale].days * (byDay ? 0.9 : 0.6))))
  const small = "text-[11px] leading-5 font-normal"
  const todayAt = x(today) + 0.5
  const edge = "absolute z-10 grid size-4 cursor-pointer place-content-center rounded-chip bg-white/80 text-ink shadow-field outline-none hover:bg-white focus-visible:shadow-focus"

  return (
    <div data-slot="timeline" data-layout={layout} className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col bg-canvas text-body text-ink", className)}>
      <div className="flex shrink-0 items-center gap-2 bg-canvas px-4 pt-4 md:absolute md:top-0 md:right-0 md:z-30 md:py-4 md:pl-3">
        <Button size="sm" className={small} onClick={() => goTo(addDays(today, -Math.round(scales[scale].days * 0.2)))}>Today</Button>
        <CompactSelect aria-label="Time shown" value={scale} onValueChange={(v) => { firstDay.current = addDays(origin, Math.round(view.left / dayWidth)); setScale(v as TimelineScale) }} options={(Object.keys(scales) as TimelineScale[]).map((v) => ({ value: v, label: scales[v].label }))} className={cn("h-6 rounded-control border-0 shadow-field", small)} />
        <Button size="sm" aria-label="Earlier" className="w-8" onClick={() => shift(-1)}><CaretLeftIcon className="size-3.5" /></Button>
        <Button size="sm" aria-label="Later" className="w-8" onClick={() => shift(1)}><CaretRightIcon className="size-3.5" /></Button>
        {onSeeRecords && <Button size="sm" className={small} onClick={onSeeRecords}>See records <ListIcon /></Button>}
      </div>
      <div ref={scroller} tabIndex={0} aria-label="Timeline" className="relative min-h-0 flex-1 overflow-auto outline-none" onScroll={(e) => { const left = e.currentTarget.scrollLeft; setView((v) => (v.left === left ? v : { ...v, left })); if (dayWidth) firstDay.current = addDays(origin, Math.round(left / dayWidth)) }}>
        <div className="relative flex min-h-full flex-col" style={{ width: total * dayWidth + (groupField ? groupWidth : 0) }}>
          {/* Date header */}
          <div className="sticky top-0 z-20 flex h-24 shrink-0 border-b border-hairline bg-canvas">
            {groupField && <div className="sticky left-0 z-20 shrink-0 border-r border-grid-line bg-canvas pt-4 pl-6 leading-[18px]" style={{ width: groupWidth }}><div className="font-semibold">Grouped by</div>{groupField.name}</div>}
            <div className="relative flex-1">
              {majors.map((d, i) => {
                const end = majors[i + 1] ? x(majors[i + 1]) : total * dayWidth
                return (
                  <div key={+d} className="absolute top-[18px] h-[18px]" style={{ left: x(d), width: end - x(d) }}>
                    <span className="sticky inline-block pr-[22px] leading-[18px] font-semibold whitespace-nowrap" style={{ left: (groupField ? groupWidth : 0) + 22 }}>
                      {byDay ? monthName(d) : byWeek ? `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}` : d.getFullYear()}
                    </span>
                  </div>
                )
              })}
              {days.filter(visible).map((d) => {
                const isToday = daysBetween(d, today) === 0
                if (byDay) return (
                  <div key={+d} className={cn("absolute top-[58px] text-center text-[11px] leading-[15px] text-ink-muted", isToday && "text-choice-blue-dark1")} style={{ left: x(d) + 4 - dayWidth / 2, width: dayWidth }}>
                    <div className="font-medium">{scale === "month" ? d.toLocaleDateString("en-GB", { weekday: "narrow" }) : d.toLocaleDateString("en-GB", { weekday: "short" })}</div>{d.getDate()}
                  </div>
                )
                return (
                  <React.Fragment key={+d}>
                    {d.getDate() === 1 && <div className="absolute top-[58px] text-[11px] leading-[15px] font-medium text-ink-muted" style={{ left: x(d) }}>{monthName(d, false)}</div>}
                    {byWeek && d.getDay() === 1 && <div className="absolute top-[73px] text-[11px] leading-[15px] text-ink-muted" style={{ left: x(d) }}>{d.getDate()}</div>}
                  </React.Fragment>
                )
              })}
              {dayWidth > 0 && <span aria-hidden className="absolute -bottom-px size-[5px] -translate-x-1/2 rounded-full bg-choice-blue-dark1" style={{ left: todayAt }} />}
            </div>
          </div>
          {/* Rows */}
          <div className="relative flex flex-1 flex-col">
            <div aria-hidden className="absolute inset-y-0" style={{ left: groupField ? groupWidth : 0, right: 0 }}>
              {!byDay && days.filter((d) => (byWeek ? d.getDay() === 1 : d.getDate() === 1) && visible(d)).map((d) => <div key={+d} className="absolute inset-y-0 w-px bg-black/5" style={{ left: x(d) }} />)}
              {dayWidth > 0 && <div className="absolute inset-y-0 w-px bg-choice-blue-dark1" style={{ left: todayAt }} />}
            </div>
            {groups.map((g) => {
              const closed = folded.includes(g.key)
              return (
                <div key={g.key} className={cn("relative flex", groupField && "[&:not(:nth-last-child(2))]:border-b border-hairline")} style={{ height: closed ? 34 : Math.max(1, g.rows) * (barHeight + 10) + 8 }}>
                  {groupField && (
                    <div className="sticky left-0 z-10 shrink-0 border-r border-grid-line bg-canvas" style={{ width: groupWidth }}>
                      <button type="button" aria-expanded={!closed} aria-label={`${valueText(groupField, g.value) || "Empty"}, ${g.records.length} records`} onClick={() => setFolded(closed ? folded.filter((k) => k !== g.key) : [...folded, g.key])} className="mt-[5px] ml-2 flex max-w-[calc(100%-12px)] cursor-pointer items-center rounded-chip outline-none focus-visible:shadow-focus">
                        {closed ? <CaretRightIcon className="size-3.5 shrink-0 text-ink-muted" /> : <CaretDownIcon className="size-3.5 shrink-0 text-ink-muted" />}
                        <span className="ml-0.5 min-w-0"><CellValue field={groupField} value={g.value} size={15} empty={<span className="text-[15px] text-ink-muted">(Empty)</span>} /></span>
                      </button>
                    </div>
                  )}
                  {!closed && (
                    <div className="relative flex-1">
                      {g.bars.map((b) => {
                        const top = 8 + b.row * (barHeight + 10), left = b.a * dayWidth, width = (b.b - b.a) * dayWidth
                        const title = [titleField, ...labelFields].map((f) => valueText(f, b.record.fields[f.id])).filter(Boolean).join(" · ") || "Unnamed record"
                        const color = colorField && (isEmptyValue(b.record.fields[colorField.id]) ? "grayLight2" : colorField.choices?.find((c) => c.id === b.record.fields[colorField.id])?.color)
                        const cutLeft = left < view.left, cutRight = left + width > view.left + view.width
                        // Keep the text in view while the bar scrolls out at the left.
                        const pad = cutLeft ? Math.min(view.left - left, width - 60) + 28 : undefined
                        return (
                          <React.Fragment key={b.record.id}>
                            <TimelineBar size={layout === "gantt" ? "sm" : "md"} color={color} title={title} onClick={() => onOpen?.(b.record.id)} className="absolute" style={{ top, left, width, paddingLeft: pad }}>
                              {/* Short bars let the text run on past the end, as Gantt does. */}
                              <span className={cn("min-w-0", layout === "gantt" ? "whitespace-nowrap" : "truncate")}>{title}</span>
                            </TimelineBar>
                            {view.width > 0 && cutLeft && <button type="button" aria-label={`Show the start of ${title}`} onClick={() => goTo(addDays(b.start, -3))} className={edge} style={{ top: top + 6, left: view.left + 6 }}><CaretLeftIcon className="size-2.5" /></button>}
                            {view.width > 0 && cutRight && <button type="button" aria-label={`Show ${title}`} onClick={() => goTo(addDays(b.start, -3))} className={edge} style={{ top: top + 6, left: view.left + view.width - 24 }}><CaretRightIcon className="size-2.5" /></button>}
                          </React.Fragment>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
            {groupField && <div aria-hidden className="sticky left-0 flex-1 border-r border-grid-line" style={{ width: groupWidth }} />}
          </div>
        </div>
      </div>
      <p className="h-[31px] shrink-0 border-t border-hairline px-2 pt-1.5 text-caption">{items.length} records</p>
    </div>
  )
}

export { Timeline }
