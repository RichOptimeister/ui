"use client"

import * as React from "react"
import { CaretDownIcon, CaretRightIcon, PlusIcon } from "@phosphor-icons/react"
import { CellValue } from "./cell-value"
import { Checkbox } from "./checkbox"
import { CheckboxField } from "./checkbox-field"
import { DateField } from "./date-field"
import { RatingField } from "./rating-field"
import { RecordMenu } from "./record-menu"
import { SelectField } from "./select-field"
import { groupRecords, isEmptyValue, parseNumber, toDate, toDay, valueText, type FieldDef, type GroupRule, type RecordData, type RecordGroup } from "../../lib/records"
import { useColumnWidths, type ColumnWidthProps } from "../../lib/column-widths"
import { cn } from "../../lib/utils"

// Airtable's interface list, from fields and records. MEASURED 31 Dec 2026 on a native list page: 44px header with 11px muted
// names; rows 32, 38, 68 or 86px plus a hairline that starts at the first field and stops 32px before the right edge; the first
// field (360px) stays put with a full-height line after it, the others are 180px. Pointing at a row fills it, shows its checkbox,
// "Open" and an editor in every cell; a click anywhere else opens the record. Grouped: 70px group header with a 15px pill, a guide
// line beside the rows, and the column names again in every group.
// Edits here: text, numbers, dates, selects, ratings and checkboxes. The other types show their value; edit those in the record.
// All rows are drawn, so page or filter lists of more than about a thousand records.
// For lists you lay out yourself (own cells, sub-lists) use data-list.tsx.
export type ListRowHeight = "short" | "medium" | "tall" | "extraTall"
const heights: Record<ListRowHeight, number> = { short: 32, medium: 38, tall: 68, extraTall: 86 }

const FIRST_WIDTH = 360
const WIDTH = 180
const MIN_WIDTH = 60
const FIRST_MIN = 160
const numbers = new Set(["number", "currency", "percent", "duration"])
const texts = new Set(["text", "longText", "email", "url", "phone", "barcode"])
const readOnlyTypes = new Set(["formula", "lookup", "autoNumber"])

/** Text or number in a hovered row: a box as wide as its text. Saves on Enter or when you leave it, Escape puts it back. */
function CellInput({ field, value, onSave, wide }: { field: FieldDef; value: unknown; onSave: (value: unknown) => void; wide?: boolean }) {
  const start = isEmptyValue(value) ? "" : field.type === "percent" ? String(+(Number(value) * 100).toFixed(4)) : valueText(field, value)
  const [text, setText] = React.useState<string | null>(null)
  const skip = React.useRef(false)
  const shown = text ?? start
  const save = () => {
    if (skip.current || text === null || text === start) { skip.current = false; setText(null); return }
    if (!text.trim()) onSave(null)
    else if (!numbers.has(field.type)) onSave(text)
    else { const n = parseNumber(field.type, text); if (n !== undefined) onSave(n) }
    setText(null)
  }
  return (
    <span className={cn("relative inline-grid h-8 max-w-full min-w-8", wide && "w-full")}>
      <span aria-hidden className="invisible overflow-hidden px-2 whitespace-pre">{shown || " "}</span>
      <input
        aria-label={field.name} value={shown} onChange={(e) => setText(e.target.value)} onBlur={save}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === "Enter") e.currentTarget.blur()
          if (e.key === "Escape") { skip.current = true; e.currentTarget.blur() }
        }}
        className="absolute inset-0 w-full rounded-control bg-canvas px-2 shadow-field outline-none hover:shadow-field-hover focus:shadow-focus"
      />
    </span>
  )
}

function PercentCell({ field, value, onSave }: { field: FieldDef; value: unknown; onSave: (value: unknown) => void }) {
  const [editing, setEditing] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => { const input = editing && box.current?.querySelector("input"); if (input) { input.focus(); input.select() } }, [editing])
  if (editing) return <div ref={box} onBlur={() => setEditing(false)}><CellInput field={field} value={value} onSave={onSave} wide /></div>
  return (
    <button type="button" aria-label={`${field.name}: ${valueText(field, value) || "empty"}`} onClick={() => setEditing(true)} className="flex h-8 w-full cursor-text items-center rounded-control px-1.5 outline-none focus-visible:shadow-focus">
      <CellValue field={field} value={isEmptyValue(value) ? 0 : value} />
    </button>
  )
}

function ListView({
  fields, records, name, widths, onWidthsChange, rowHeight = "medium", wrapHeaders, group, selected, onSelectedChange, onOpen, recordMenu, onCellChange, onAdd, className,
}: ColumnWidthProps & {
  /** The first one is the fixed column. */
  fields: FieldDef[]
  records: RecordData[]
  rowHeight?: ListRowHeight
  /** Column names over two lines instead of cut off. */
  wrapHeaders?: boolean
  group?: GroupRule
  selected?: string[]
  /** Leave out for a list without checkboxes. */
  onSelectedChange?: (ids: string[]) => void
  onOpen?: (id: string) => void
  /** Right-click actions per record, for example { onDelete }. */
  recordMenu?: (record: RecordData) => Omit<React.ComponentProps<typeof RecordMenu>, "children">
  /** Leave out for a read-only list. */
  onCellChange?: (id: string, fieldId: string, value: unknown) => void
  /** Adds "+ Add record". In a grouped list it gets the group's value. */
  onAdd?: (groupValue?: unknown) => void
  className?: string
}) {
  const [folded, setFolded] = React.useState<string[]>([])
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  const leave = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [scrolled, setScrolled] = React.useState(false)
  const box = React.useRef<HTMLDivElement>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  const grip = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => () => clearTimeout(leave.current), [])

  const lead = group && fields.some((f) => f.id === group.fieldId) ? 96 : 76 // left of the first field
  const variable = (id: string) => `--list-col-${fields.findIndex((f) => f.id === id)}`
  const { width, handle } = useColumnWidths({
    name, widths, onWidthsChange,
    fallback: (id) => (id === fields[0]?.id ? FIRST_WIDTH : WIDTH),
    // The fixed column takes at most half of the list.
    limits: (id) => (id === fields[0]?.id ? [FIRST_MIN, Math.max(FIRST_MIN, (box.current?.clientWidth ?? 0) / 2 - lead)] : [MIN_WIDTH, 10000]),
    preview: (id, px) => box.current?.style.setProperty(variable(id), `${px}px`),
  })
  const w = (f: FieldDef) => `var(${variable(f.id)})`
  const [first, ...rest] = fields
  if (!first) return null
  const groupField = group && fields.find((f) => f.id === group.fieldId)
  const groups: RecordGroup[] = group && groupField ? groupRecords(records, group, fields) : [{ key: "all", value: undefined, records }]
  const sel = selected ?? []
  const frozen = `calc(${lead}px + ${w(first)})`
  const height = heights[rowHeight]
  const top = { short: 0, medium: 3, tall: 8, extraTall: 8 }[rowHeight]
  const wrap = height > 38

  // Opens a gap of 32px at the right of the window, however far the list is scrolled.
  const rule = <div aria-hidden className="sticky h-px bg-hairline" style={{ left: lead, width: `calc(100cqw - ${lead + 32}px)` }} />
  const divider = (f: FieldDef) => (
    <div {...handle(f.id, f.name)} className="group/handle absolute inset-y-0 right-0 z-[1] w-4 cursor-ew-resize touch-none opacity-0 outline-none group-hover/header:opacity-100 focus-visible:opacity-100">
      <span className="absolute top-[18px] left-[3px] h-[21px] w-[3px] rounded-[2px] bg-ink-placeholder group-hover/handle:bg-focus group-focus-visible/handle:bg-focus" />
    </div>
  )
  // The blue grip follows the pointer along the line.
  const moveGrip = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (grip.current) grip.current.style.top = `${Math.max(0, Math.min(r.height - 26, e.clientY - r.top - 13))}px`
  }
  const title = cn("block", wrapHeaders ? "line-clamp-2 pb-2" : "truncate")
  const header = (
    <div role="row" className={cn("group/header flex text-[11px] leading-[18px] text-ink-muted", !groupField && "sticky top-0 z-[5] bg-canvas")}>
      <div className="sticky left-0 z-[3] min-h-11 shrink-0 bg-canvas pt-4 pr-2" style={{ width: frozen, paddingLeft: lead }} role="columnheader"><span className={title}>{first.name}</span></div>
      {rest.map((f) => <div key={f.id} role="columnheader" className="relative min-h-11 shrink-0 px-2 pt-4" style={{ width: w(f) }}><span className={title}>{f.name}</span>{divider(f)}</div>)}
    </div>
  )

  const cell = (r: RecordData, f: FieldDef, live: boolean) => {
    const v = r.fields[f.id], set = (x: unknown) => onCellChange?.(r.id, f.id, x)
    const label = { "aria-label": f.name }
    if (f.type === "checkbox") return <CheckboxField {...label} variant="list" checked={!!v} disabled={!onCellChange} tabIndex={live ? 0 : -1} onCheckedChange={set} className="mt-1.5 ml-3" />
    if (live && onCellChange && !readOnlyTypes.has(f.type)) {
      const box = wrap ? "max-h-full" : "h-8 flex-nowrap overflow-hidden [&>svg]:top-px [&>svg]:right-px [&>svg]:h-[30px] [&>svg]:w-8 [&>svg]:rounded-control [&>svg]:bg-canvas [&>svg]:py-2 [&>svg]:pr-3 [&>svg]:pl-1.5"
      if (f.type === "singleSelect") return <SelectField {...label} choices={f.choices ?? []} value={(v as string) ?? null} onValueChange={set} menu="list" className="[&>svg]:right-[13px] [&>svg]:text-ink" />
      if (f.type === "multiSelect") return <SelectField multiple {...label} choices={f.choices ?? []} value={(v as string[]) ?? []} onValueChange={set} className={cn("gap-1 py-[5px]", box)} />
      if (f.type === "date") return <DateField value={toDate(v)} onValueChange={(d) => set(d ? toDay(d) : null)} />
      if (f.type === "rating") return <RatingField boxed {...label} value={Number(v) || 0} onValueChange={(n) => set(n || null)} className="ml-0.5 inline-flex w-auto" />
      if (f.type === "percent") return <PercentCell field={f} value={v} onSave={set} />
      if (texts.has(f.type) || numbers.has(f.type)) return <CellInput key={r.id + f.id} field={f} value={v} onSave={set} />
    }
    if (f.type === "rating") return <div className="ml-0.5 flex h-8 items-center px-2"><RatingField readOnly hideEmpty {...label} value={Number(v) || 0} /></div>
    const pills = ["singleSelect", "multiSelect", "link", "people", "attachment"].includes(f.type)
    return (
      <div className={cn("flex min-w-0", f.type === "percent" ? "h-8 items-center px-1.5" : "px-2", pills ? "-mr-1 py-[5px]" : f.type !== "percent" && "min-h-8 items-start py-[7px]")} style={{ maxHeight: height - top }}>
        <CellValue field={f} value={f.type === "percent" && isEmptyValue(v) ? 0 : v} wrap={wrap && f.type !== "attachment"} />
      </div>
    )
  }

  const row = (r: RecordData) => {
    const live = hovered === r.id || focused === r.id, on = sel.includes(r.id)
    const fill = live ? "bg-collaborator" : on ? "bg-surface-subtle" : "bg-canvas"
    return (
      <RecordMenu key={r.id} {...recordMenu?.(r)}>
        <div
          role="row" aria-selected={onSelectedChange ? on : undefined} tabIndex={0} data-slot="list-view-row"
          onPointerEnter={() => setHovered(r.id)}
          onPointerLeave={() => setHovered((h) => (h === r.id ? null : h))}
          // An open list of options counts as inside the row, so the row keeps its editors until you are done.
          onFocus={() => { clearTimeout(leave.current); setFocused(r.id) }}
          onBlur={() => { clearTimeout(leave.current); leave.current = setTimeout(() => setFocused(null), 30) }}
          onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) onOpen?.(r.id) }}
          onClick={(e) => { if (e.currentTarget.contains(e.target as Node) && !(e.target as Element).closest("button,input,a,[role=combobox],[role=radiogroup],[data-lead]")) onOpen?.(r.id) }}
          className={cn("outline-none", onOpen && "cursor-pointer", "[&:focus-visible>div:first-child]:shadow-focus")}
        >
          <div className={cn("flex", fill)} style={{ height }}>
            <div className={cn("sticky left-0 z-[2] flex shrink-0", fill)} style={{ width: frozen }}>
              <div data-lead className="flex shrink-0 cursor-default pl-[26px]" style={{ width: lead - 2, paddingTop: top + 9 }}>
                {onSelectedChange && <Checkbox aria-label={`Select ${valueText(first, r.fields[first.id]) || "record"}`} checked={on} onCheckedChange={(v) => onSelectedChange(v === true ? [...sel, r.id] : sel.filter((x) => x !== r.id))} className={cn("size-3.5", !live && !sel.length && "opacity-0")} />}
              </div>
              <div role="rowheader" className="min-w-0 flex-1" style={{ paddingTop: top }}>{cell(r, first, live)}</div>
              {onOpen && live && <button type="button" onClick={() => onOpen(r.id)} className="mr-3 ml-2 flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-chip px-1 text-[11px] font-medium outline-none focus-visible:shadow-focus" style={{ marginTop: top }}>Open<CaretRightIcon className="size-3" /></button>}
            </div>
            {rest.map((f) => <div key={f.id} role="cell" className="min-w-0 shrink-0 pr-2 pl-1" style={{ width: w(f), paddingTop: top }}>{cell(r, f, live)}</div>)}
          </div>
          {rule}
        </div>
      </RecordMenu>
    )
  }

  return (
    <div ref={box} data-slot="list-view" style={Object.fromEntries(fields.map((f) => [variable(f.id), `${width(f.id)}px`])) as React.CSSProperties} className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col bg-canvas text-body leading-[18px] text-ink", className)}>
      <div ref={scroller} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)} role="table" aria-label="Records" className="[container-type:inline-size] min-h-0 flex-1 overflow-auto [container-type:inline-size]">
        <div className="min-w-max pb-4">
          {groups.map((g) => {
            const closed = folded.includes(g.key)
            return (
              <div key={g.key} role="rowgroup">
                {groupField && (
                  <div className="sticky left-0 z-[3] h-[70px] pt-4" style={{ width: frozen }}>
                    <div className="truncate pl-[72px] text-[11px] leading-[18px] text-ink-muted">{groupField.name}</div>
                    <button type="button" aria-expanded={!closed} aria-label={valueText(groupField, g.value) || "Empty"} onClick={() => setFolded(closed ? folded.filter((k) => k !== g.key) : [...folded, g.key])} className="ml-11 flex h-[34px] max-w-[calc(100%-52px)] cursor-pointer items-center rounded-chip pr-2 pl-1 outline-none focus-visible:shadow-focus">
                      {closed ? <CaretRightIcon className="size-4 shrink-0" /> : <CaretDownIcon className="size-4 shrink-0" />}
                      <span className="ml-2 flex min-w-0"><CellValue field={groupField} value={g.value} size={15} empty={<span className="text-[15px]">(Empty)</span>} /></span>
                      <span className="ml-3.5 text-ink-muted tabular-nums">{g.records.length}</span>
                    </button>
                  </div>
                )}
                {!closed && (
                  <>
                    <div className="relative">
                      {header}
                      {rule}
                      {g.records.map(row)}
                      {groupField && <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-[4] w-full"><div className="sticky left-14 h-full w-px bg-hairline" /></div>}
                    </div>
                    {onAdd && <button type="button" onClick={() => onAdd(groupField ? g.value ?? null : undefined)} className="sticky z-[3] flex h-[34px] cursor-pointer items-center gap-0.5 rounded-chip pr-2 text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus" style={{ left: lead, marginLeft: lead }}><PlusIcon className="size-4" />Add record</button>}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div
        {...handle(first.id, first.name)}
        onPointerEnter={moveGrip}
        onPointerMoveCapture={moveGrip}
        onWheel={(e) => scroller.current?.scrollBy(e.deltaX, e.deltaY)}
        className="group/divider absolute top-0 bottom-16 z-[6] w-4 cursor-ew-resize touch-none outline-none"
        style={{ left: `calc(${frozen} - 15px)` }}
      >
        <span className={cn("absolute inset-y-0 left-[15px] w-px bg-choice-gray-light1 group-hover/divider:w-0.5 group-hover/divider:bg-ink-muted/60 group-focus-visible/divider:w-0.5 group-focus-visible/divider:bg-focus after:absolute after:inset-y-0 after:left-full after:w-1 after:bg-black/5 after:transition-opacity after:duration-200", !scrolled && "after:opacity-0")} />
        <span ref={grip} className="absolute top-0 left-[13px] hidden h-[26px] w-1.5 rounded-full bg-focus group-hover/divider:block" />
      </div>
      <div aria-live="polite" className="h-8 shrink-0 px-2 pt-2 text-caption leading-[18px]">{records.length} record{records.length === 1 ? "" : "s"}</div>
    </div>
  )
}

export { ListView }
