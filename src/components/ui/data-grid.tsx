"use client"

import * as React from "react"
import { ArrowsOutSimpleIcon, CaretDownIcon, CaretRightIcon, PlusIcon } from "@phosphor-icons/react"
import { CellValue } from "./cell-value"
import { Checkbox } from "./checkbox"
import { DateField } from "./date-field"
import { FieldIcon } from "./field-icon"
import { RatingField } from "./rating-field"
import { SelectField } from "./select-field"
import { choiceColorHex, type ChoiceColor } from "../../lib/choice-colors"
import { formatNumber, groupRecords, isEmptyValue, toDate, toDay, valueText, type FieldDef, type GroupRule, type RecordData, type RecordGroup } from "../../lib/records"
import { RecordMenu } from "./record-menu"
import { useColumnWidths, type ColumnWidthProps } from "../../lib/column-widths"
import { cn } from "../../lib/utils"

// Airtable's grid. MEASURED 31 Dec 2026: 32px header with 16px field icons and 13px/500 names, #d1d1d1 under it; rows 32, 56, 88 or
// 128px with #dde1e3 lines; row number (12px, muted) that turns into a checkbox and an expand button on hover; the first field stays
// put with a #ccc line; 48px group rows (9px capitals over a 15px pill, count at the right, totals); a "+" row; a 34px totals bar.
// Column dividers: 16px grab area over the line, a 3px focus-blue bar while hovered or dragged, columns at least 60px, live while dragging.
// One click selects a cell, arrow keys move, Enter or typing edits, Escape stops, Space opens the record.
// Editing here: text, numbers, dates, selects, ratings and checkboxes; the other types open in the record.
// All rows are drawn, so page or filter lists of more than about a thousand records.
export type GridSummary = "sum" | "average" | "empty" | "filled"
const summaryNames: Record<GridSummary, string> = { sum: "Sum", average: "Avg", empty: "Empty", filled: "Filled" }

const NUMBER_WIDTH = 72
const rightAligned = new Set(["number", "currency", "duration", "autoNumber"])
const typed = new Set(["text", "longText", "email", "url", "phone", "barcode", "number", "currency", "percent", "duration"])

function summarise(field: FieldDef, kind: GridSummary, records: RecordData[]): string {
  const values = records.map((r) => r.fields[field.id])
  if (kind === "empty" || kind === "filled") return String(values.filter((v) => isEmptyValue(v) === (kind === "empty")).length)
  const n = values.filter((v): v is number => typeof v === "number"), sum = n.reduce((a, b) => a + b, 0)
  return n.length ? formatNumber(field, kind === "sum" ? sum : sum / n.length) : ""
}

function DataGrid({
  fields, records, name, widths, onWidthsChange, rowHeight = 32, wrapHeaders, group, summaries = {}, rowColor, selected, onSelectedChange, onOpen, recordMenu, onCellChange, onAdd, className,
}: ColumnWidthProps & {
  /** The first one is the frozen column. */
  fields: FieldDef[]
  records: RecordData[]
  /** See rowHeightPx in row-height-menu.tsx. */
  rowHeight?: number
  wrapHeaders?: boolean
  group?: GroupRule
  /** Totals per field id, in the group rows and the bar at the bottom. */
  summaries?: Record<string, GridSummary>
  /** A 4px colour bar at the start of each row. */
  rowColor?: (record: RecordData) => ChoiceColor | undefined
  selected?: string[]
  onSelectedChange?: (ids: string[]) => void
  onOpen?: (id: string) => void
  /** Right-click actions per record, for example { onDelete }. */
  recordMenu?: (record: RecordData) => Omit<React.ComponentProps<typeof RecordMenu>, "children">
  /** Leave out for a read-only grid. */
  onCellChange?: (id: string, fieldId: string, value: unknown) => void
  /** Adds the "+" rows. In a grouped grid it gets the group's value. */
  onAdd?: (groupValue?: unknown) => void
  className?: string
}) {
  const [cell, setCell] = React.useState<{ id: string; field: string } | null>(null)
  const [editing, setEditing] = React.useState<string | null>(null) // the text typed so far
  const [folded, setFolded] = React.useState<string[]>([])
  const root = React.useRef<HTMLDivElement>(null)
  const uid = React.useId()
  const groups: RecordGroup[] = group ? groupRecords(records, group, fields) : [{ key: "all", value: undefined, records }]
  const groupField = group && fields.find((f) => f.id === group.fieldId)
  const rows = groups.flatMap((g) => (folded.includes(g.key) ? [] : g.records))
  const sel = selected ?? []
  const editable = (f: FieldDef) => !!onCellChange && !["formula", "lookup", "autoNumber"].includes(f.type)
  const lead = groupField ? 12 : 0 // grouped grids are indented
  const template = "var(--grid-cols)"
  const columns = (px: (id: string) => number) => `${NUMBER_WIDTH + lead}px ${fields.map((f) => `${px(f.id)}px`).join(" ")} minmax(0, 1fr)`
  const box = React.useRef<HTMLDivElement>(null)
  const { width, handle } = useColumnWidths({
    name, widths, onWidthsChange, fallback: () => 180, limits: () => [60, 10000],
    preview: (id, px) => box.current?.style.setProperty("--grid-cols", columns((x) => (x === id ? px : width(x)))),
  })
  const numberWidth = NUMBER_WIDTH + lead

  const cellId = (id: string, field: string) => `${uid}-${id}-${field}`
  const select = (id: string, field: string) => {
    setEditing(null)
    setCell({ id, field })
    requestAnimationFrame(() => document.getElementById(cellId(id, field))?.scrollIntoView({ block: "nearest", inline: "nearest" }))
  }
  const save = (r: RecordData, f: FieldDef, text: string) => {
    setEditing(null)
    root.current?.focus()
    const t = text.trim()
    const num = Number(t.replace(/[^\d.-]/g, ""))
    if (["number", "currency", "percent"].includes(f.type)) { if (!t) onCellChange?.(r.id, f.id, null); else if (!isNaN(num)) onCellChange?.(r.id, f.id, f.type === "percent" ? num / 100 : num) }
    else if (f.type === "duration") { const [h, m = "0"] = t.split(":"); if (!t) onCellChange?.(r.id, f.id, null); else if (!isNaN(+h) && !isNaN(+m)) onCellChange?.(r.id, f.id, +h * 3600 + +m * 60) }
    else if (text !== (r.fields[f.id] ?? "")) onCellChange?.(r.id, f.id, text)
  }
  const editText = (r: RecordData, f: FieldDef) => {
    const v = r.fields[f.id]
    if (isEmptyValue(v)) return ""
    return f.type === "percent" ? String(+(Number(v) * 100).toFixed(4)) : f.type === "duration" ? valueText(f, v) : String(v)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (editing !== null || e.target !== root.current) return
    if (!cell) {
      if (e.key.startsWith("Arrow") && rows[0]) { e.preventDefault(); select(rows[0].id, fields[0].id) }
      return
    }
    const r = rows.findIndex((x) => x.id === cell.id), c = fields.findIndex((f) => f.id === cell.field)
    const record = rows[r], field = fields[c]
    if (!record || !field) return
    const move = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[e.key]
    if (move) {
      e.preventDefault()
      const nr = rows[Math.max(0, Math.min(rows.length - 1, r + move[0]))], nc = fields[Math.max(0, Math.min(fields.length - 1, c + move[1]))]
      select(nr.id, nc.id)
    } else if (e.key === "Escape") setCell(null)
    else if (e.key === " ") { e.preventDefault(); onOpen?.(record.id) }
    else if (!editable(field)) return
    else if (e.key === "Enter") {
      e.preventDefault()
      if (typed.has(field.type)) setEditing(editText(record, field))
      else if (field.type === "checkbox") onCellChange?.(record.id, field.id, !record.fields[field.id])
      else (document.getElementById(cellId(record.id, field.id))?.querySelector("input, button, [role=combobox]") as HTMLElement | null)?.click()
    } else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); onCellChange?.(record.id, field.id, null) }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && typed.has(field.type)) { e.preventDefault(); setEditing(e.key) }
  }

  const content = (r: RecordData, f: FieldDef, on: boolean) => {
    const v = r.fields[f.id], set = (x: unknown) => onCellChange?.(r.id, f.id, x)
    if (on && editable(f)) {
      if (editing !== null && typed.has(f.type)) {
        return (
          <input
            autoFocus aria-label={f.name} value={editing} onChange={(e) => setEditing(e.target.value)} onBlur={(e) => save(r, f, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); save(r, f, e.currentTarget.value) }
              if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setEditing(null); root.current?.focus() }
            }}
            className={cn("h-full w-full bg-canvas px-1.5 outline-none", rightAligned.has(f.type) && "text-right")}
          />
        )
      }
      const flat = "h-full min-h-0 rounded-none bg-transparent shadow-none hover:shadow-none focus-visible:shadow-none data-[state=open]:shadow-none"
      if (f.type === "singleSelect") return <SelectField aria-label={f.name} choices={f.choices ?? []} value={(v as string) ?? null} onValueChange={set} className={cn(flat, "py-1 pl-1.5")} />
      if (f.type === "multiSelect") return <SelectField multiple aria-label={f.name} choices={f.choices ?? []} value={(v as string[]) ?? []} onValueChange={set} className={cn(flat, "gap-1 overflow-hidden py-1 pl-1")} />
      if (f.type === "date") return <DateField value={toDate(v)} onValueChange={(d) => set(d ? toDay(d) : null)} className={cn(flat, "focus-within:shadow-none hover:focus-within:shadow-none px-2")} />
      if (f.type === "rating") return <div className="px-1.5 py-2"><RatingField aria-label={f.name} value={Number(v) || 0} onValueChange={set} /></div>
    }
    if (f.type === "checkbox") return <button type="button" tabIndex={-1} disabled={!onCellChange} role="checkbox" aria-checked={!!v} aria-label={f.name} onClick={() => set(!v)} className="grid h-8 w-full cursor-pointer place-content-center outline-none disabled:cursor-default"><CellValue field={f} value={v} /></button>
    const pills = ["singleSelect", "multiSelect", "link", "people", "attachment"].includes(f.type)
    const tall = rowHeight > 32
    return (
      <div className={cn("px-1.5", pills ? "py-[4.5px]" : f.type === "percent" ? "py-[9.5px]" : f.type === "rating" ? "py-2" : "py-1.5", rightAligned.has(f.type) && "text-right")} style={{ maxHeight: rowHeight - 1 }}>
        <CellValue field={f} value={v} wrap={tall && f.type !== "attachment"} className={f.type === "attachment" && tall ? "[&_img]:max-w-none" : !pills && !tall && f.type !== "rating" ? "block" : undefined} />
      </div>
    )
  }

  const total = (f: FieldDef, list: RecordData[]) => summaries[f.id] && (
    <span className="truncate text-[13px] text-ink-muted"><span className="mr-1 text-[11px]">{summaryNames[summaries[f.id]]}</span>{summarise(f, summaries[f.id], list)}</span>
  )
  const line = "border-r border-b border-grid-row-rule"
  const frozen = "border-r-grid-line"
  const addRow = (key: string, value?: unknown) => (
    <button key={key} type="button" aria-label="Add record" onClick={() => onAdd?.(value)} className="group/add grid h-8 w-full cursor-pointer text-left outline-none" style={{ gridTemplateColumns: template }}>
      <span className={cn("sticky left-0 z-10 col-span-2 flex items-center border-r border-b border-b-grid-row-rule bg-canvas group-hover/add:bg-surface-subtle group-focus-visible/add:shadow-focus", frozen)} style={{ paddingLeft: lead + 8 }}><PlusIcon className="size-4 text-ink-muted" /></span>
      <span className="col-span-full col-start-3 border-b border-grid-row-rule bg-canvas group-hover/add:bg-surface-subtle" />
    </button>
  )
  let n = 0
  return (
    <div ref={box} data-slot="data-grid" style={{ "--grid-cols": columns(width) } as React.CSSProperties} className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-surface-subtle text-body leading-[18px] text-ink", className)}>
      <div
        ref={root} role="grid" aria-label="Records" aria-rowcount={records.length + 1} aria-colcount={fields.length + 1} aria-multiselectable={!!onSelectedChange || undefined}
        aria-activedescendant={cell ? cellId(cell.id, cell.field) : undefined} tabIndex={0} onKeyDown={onKeyDown}
        className="min-h-0 flex-1 overflow-auto outline-none [scrollbar-gutter:auto]"
      >
        <div className="min-w-max">
          {/* Header */}
          <div role="row" className="sticky top-0 z-20 grid min-h-8" style={{ gridTemplateColumns: template }}>
            <div role="columnheader" aria-label="Row" className="sticky left-0 z-10 flex h-full items-start border-b border-grid-line bg-canvas pt-2" style={{ paddingLeft: lead + 8 }}>
              {onSelectedChange && <Checkbox aria-label="Select all" checked={sel.length > 0 && rows.every((r) => sel.includes(r.id)) ? true : sel.length ? "indeterminate" : false} onCheckedChange={(v) => onSelectedChange(v === true ? rows.map((r) => r.id) : [])} />}
            </div>
            {fields.map((f, i) => (
              <div key={f.id} role="columnheader" className={cn("relative flex items-start gap-1.5 border-r border-b border-grid-line bg-canvas px-1.5 py-1.5 leading-[19.5px] font-medium", i === 0 && cn("sticky z-10", frozen))} style={i === 0 ? { left: numberWidth } : undefined}>
                <FieldIcon type={f.type} className="mt-[1.5px]" />
                <span className={cn("min-w-0", wrapHeaders ? "line-clamp-3" : "truncate")}>{f.name}</span>
                <div {...handle(f.id, f.name)} className="group/handle absolute inset-y-0 -right-2 z-[1] w-4 cursor-ew-resize touch-none outline-none">
                  <span className="absolute inset-y-0 left-[7px] w-[3px] rounded-[2px] bg-focus opacity-0 group-hover/handle:opacity-100 group-focus-visible/handle:opacity-100" />
                </div>
              </div>
            ))}
            <div className="border-b border-grid-line bg-canvas" />
          </div>
          {groups.map((g, gi) => {
            const closed = folded.includes(g.key)
            return (
              <div key={g.key} role="rowgroup" className={cn(gi > 0 && "border-t border-grid-row-rule mt-[7px]")}>
                {groupField && (
                  <div role="row" className="grid h-12" style={{ gridTemplateColumns: template }}>
                    <div role="gridcell" className={cn("sticky left-0 z-10 col-span-2 flex items-center border-r border-b border-b-grid-row-rule bg-surface-subtle pr-4", frozen)}>
                      <button type="button" aria-expanded={!closed} aria-label={valueText(groupField, g.value) || "Empty"} onClick={() => setFolded(closed ? folded.filter((k) => k !== g.key) : [...folded, g.key])} className="mt-0 ml-4 grid h-8 w-8 shrink-0 cursor-pointer place-content-center rounded-chip outline-none focus-visible:shadow-focus">{closed ? <CaretRightIcon className="size-3.5" /> : <CaretDownIcon className="size-3.5" />}</button>
                      <div className="min-w-0 flex-1 self-start">
                        <div className="truncate pt-1 text-[9px] leading-[13.5px] tracking-wide text-ink-muted uppercase">{groupField.name}</div>
                        <CellValue field={groupField} value={g.value} size={15} empty={<span className="text-[15px] leading-[22px]">(Empty)</span>} />
                      </div>
                      <span className="pl-2 text-[11px] text-ink-muted">{g.records.length}</span>
                    </div>
                    {fields.slice(1).map((f) => <div key={f.id} role="gridcell" className={cn("flex items-center bg-surface-subtle px-3.5", line)}>{total(f, g.records)}</div>)}
                    <div className="border-b border-grid-row-rule" />
                  </div>
                )}
                {!closed && g.records.map((r) => {
                  n++
                  const chosen = sel.includes(r.id), color = rowColor?.(r)
                  const bg = chosen ? "bg-[color-mix(in_srgb,var(--color-focus)_7%,white)]" : "bg-canvas group-hover/row:bg-[color-mix(in_srgb,black_3%,white)]" // GUESS: selected row = 7% focus blue on white
                  return (
                    <RecordMenu key={r.id} {...recordMenu?.(r)}>
                    <div role="row" aria-selected={chosen} aria-rowindex={n + 1} className="group/row grid" style={{ gridTemplateColumns: template, height: rowHeight }}>
                      <div role="gridcell" className={cn("sticky left-0 z-10 flex items-start border-b border-grid-row-rule", bg)} style={{ paddingLeft: lead }}>
                        {color && <span aria-hidden className="absolute inset-y-0 w-1" style={{ background: choiceColorHex[color] }} />}
                        <span className={cn("w-8 pt-[7px] text-center text-[12px] tabular-nums text-ink-muted", onSelectedChange && (chosen ? "hidden" : "group-hover/row:hidden"))}>{n}</span>
                        {onSelectedChange && <span className={cn("w-8 place-content-center pt-2", chosen ? "grid" : "hidden group-hover/row:grid")}><Checkbox aria-label={`Select row ${n}`} checked={chosen} onCheckedChange={(v) => onSelectedChange(v === true ? [...sel, r.id] : sel.filter((x) => x !== r.id))} /></span>}
                        {onOpen && <button type="button" tabIndex={-1} aria-label="Expand record" onClick={() => onOpen(r.id)} className="mt-1 ml-1 grid size-6 cursor-pointer place-content-center rounded-control bg-canvas opacity-0 shadow-field outline-none group-hover/row:opacity-100 hover:shadow-field-hover focus-visible:opacity-100 focus-visible:shadow-focus"><ArrowsOutSimpleIcon className="size-3.5" /></button>}
                      </div>
                      {fields.map((f, i) => {
                        const on = cell?.id === r.id && cell.field === f.id
                        return (
                          <div
                            key={f.id} id={cellId(r.id, f.id)} role="gridcell" aria-selected={on} aria-colindex={i + 2}
                            onMouseDown={() => { if (!on) { select(r.id, f.id) } }}
                            onClick={(e) => { if (e.target === e.currentTarget || !(e.target as HTMLElement).closest("input,button,a,[role=combobox]")) root.current?.focus() }}
                            onDoubleClick={() => { if (editable(f) && typed.has(f.type)) setEditing(editText(r, f)) }}
                            className={cn("relative min-w-0", line, bg, i === 0 && cn("sticky z-10", frozen), !on && "overflow-hidden", on && "z-[11] bg-canvas after:pointer-events-none after:absolute after:-inset-px after:border-2 after:border-focus")}
                            style={i === 0 ? { left: numberWidth } : undefined}
                          >{content(r, f, on)}</div>
                        )
                      })}
                      <div />
                    </div>
                    </RecordMenu>
                  )
                })}
                {!closed && onAdd && addRow("add", g.value)}
              </div>
            )
          })}
        </div>
      </div>
      <Totals root={root} template={template} fields={fields} count={records.length} total={(f) => total(f, records)} />
    </div>
  )
}

function Totals({ root, template, fields, count, total }: { root: React.RefObject<HTMLDivElement | null>; template: string; fields: FieldDef[]; count: number; total: (f: FieldDef) => React.ReactNode }) {
  const bar = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = root.current
    if (!el) return
    const sync = () => { if (bar.current) bar.current.scrollLeft = el.scrollLeft }
    el.addEventListener("scroll", sync, { passive: true })
    return () => el.removeEventListener("scroll", sync)
  }, [root])
  return (
    <div ref={bar} className="h-[34px] shrink-0 overflow-hidden border-t border-grid-row-rule bg-canvas">
      <div className="grid h-full min-w-max" style={{ gridTemplateColumns: template }}>
        <div className="sticky left-0 z-10 col-span-2 border-r border-grid-line bg-canvas px-2 pt-[5px] text-caption">{count} records</div>
        {fields.slice(1).map((f) => <div key={f.id} className="truncate px-3.5 pt-[3px]">{total(f)}</div>)}
      </div>
    </div>
  )
}

export { DataGrid }
