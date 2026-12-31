"use client"

import * as React from "react"
import { CaretDownIcon, CaretRightIcon } from "@phosphor-icons/react"
import { Checkbox } from "./checkbox"
import { LinkChip } from "./link-chip"
import { readWidths, subscribeWidths, writeWidths, type ColumnWidths } from "../../lib/column-widths"
import { cn } from "../../lib/utils"

// Interface list with resizable columns, collapsible groups, a frozen first column and expandable rows.
// MEASURED on native interface list pages: header 28px with 11px muted labels, rows 32px + 1px hairline, cells 8px
// side padding. Resize handle: 3 x 21px, 16px grab area, blue while hovered or dragged, columns at least 60px.
// Grouped: group label 11px muted at 48px, value under it, first column text at 50px, hairline from 48px to 32px
// before the right edge, a soft 4px shadow once scrolled sideways. Expandable rows: 34px, 17px/500 title,
// sub-list indented under it, then the main header again.
//
// For a plain grid row with a number gutter use list-row.tsx; for checkbox trees use tree-list.tsx.

const COLUMN_MIN = 60
const COLUMN_MAX = 10000
/** Room left of the first column's text in a grouped list. It is part of that column's width. */
const FROZEN_PAD = 48

export type DataListColumn = {
  id: string
  label: string
  /** Grid track until someone resizes a column, e.g. "minmax(140px,1fr)" or "130px". */
  track: string
  /** Extra space before the label, in px. */
  inset?: number
}
export type DataListGroup = {
  /** Name of the field the list is grouped by, e.g. "Status". */
  label: string
  /** The group's value, usually a ChoicePill. */
  value: React.ReactNode
  count: number
}
type Widths = ColumnWidths

function parseWidths(text: string | null, columns: DataListColumn[]): Widths | null {
  if (!text) return null
  try {
    const w = JSON.parse(text) as Widths | null
    return w && columns.every((c) => typeof w[c.id] === "number") ? w : null
  } catch { return null }
}

// ---------- Contexts ----------
const FrozenContext = React.createContext(false)
const HeaderContext = React.createContext<(() => React.ReactNode) | null>(null)

const GRID = "grid grid-cols-[var(--list-cols)]"
// The first cell sticks to the left edge and draws its own piece of the hairline plus the line under the group chevron.
const FROZEN_CELL =
  "[&>*:first-child]:sticky [&>*:first-child]:left-0 [&>*:first-child]:z-[2] [&>*:first-child]:h-full " +
  "[&>*:first-child]:before:absolute [&>*:first-child]:before:inset-y-0 [&>*:first-child]:before:left-8 [&>*:first-child]:before:w-px [&>*:first-child]:before:bg-hairline " +
  "[&>*:first-child]:after:absolute [&>*:first-child]:after:right-0 [&>*:first-child]:after:bottom-0 [&>*:first-child]:after:left-12 [&>*:first-child]:after:h-px [&>*:first-child]:after:bg-hairline"
const FROZEN_LINE =
  "relative after:pointer-events-none after:absolute after:right-8 after:bottom-0 after:left-[var(--list-frozen)] after:h-px after:bg-hairline"
const STICKY_HEADER = "sticky -top-4 z-[1] bg-canvas pt-4"

/**
 * Put it in a scrolling container: <ListPageBody>, or `frozen` for grouped lists.
 * Lists with the same `name` share their column widths. Give the list a `key` when one place shows different column sets.
 */
function DataList({
  name, columns, lead, minWidth = 0, indent, group, className, children, ...props
}: Omit<React.ComponentProps<"div">, "ref"> & {
  /** Key for the saved column widths. */
  name: string
  columns: DataListColumn[]
  /** Fixed first column that can't be resized, for checkboxes. Not for grouped lists. */
  lead?: { width: number; header?: React.ReactNode }
  minWidth?: number
  /** Makes this a sub-list between the rows of another DataList, this many px in. Follow it with DataListRepeatHeader. */
  indent?: number
  /** One DataList per group, inside <ListPageBody frozen>. The first column's track must then be a fixed width. */
  group?: DataListGroup
}) {
  const key = `data-list:${name}`
  const root = React.useRef<HTMLDivElement>(null)
  const stored = React.useSyncExternalStore(subscribeWidths, () => readWidths(key), () => null)
  const widths = parseWidths(stored, columns)
  const [dragging, setDragging] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(true)
  const drag = React.useRef<{ id: string; x: number; start: Widths; now: Widths } | null>(null)
  const frozen = !!group
  const first = columns[0]?.id

  const vars = (w: Widths | null) => ({
    cols: [lead && `${lead.width}px`, ...columns.map((c) => (w ? `${w[c.id]}px` : c.track))].filter(Boolean).join(" "),
    min: `${(w ? columns.reduce((n, c) => n + w[c.id], lead?.width ?? 0) : minWidth) + (frozen ? 32 : 0)}px`,
  })
  const frozenWidth = widths ? `${widths[first]}px` : columns[0]?.track
  // ListPageBody draws the edge shadow, so it needs the width of the first column.
  React.useLayoutEffect(() => {
    if (frozen) root.current?.closest<HTMLElement>("[data-frozen-body]")?.style.setProperty("--list-frozen", frozenWidth)
  }, [frozen, frozenWidth])

  const measure = (): Widths =>
    Object.fromEntries(
      [...(root.current?.querySelector("[data-list-header]")?.querySelectorAll<HTMLElement>("[data-column]") ?? [])]
        .map((el) => [el.dataset.column ?? "", el.getBoundingClientRect().width])
    )
  const resized = (from: Widths, id: string, dx: number): Widths => {
    const min = COLUMN_MIN + (frozen && id === first ? FROZEN_PAD : 0)
    return { ...from, [id]: Math.round(Math.max(min, Math.min(COLUMN_MAX, from[id] + dx))) }
  }
  // While dragging, write straight to the CSS variables: the rows follow without rendering again.
  const preview = (w: Widths) => {
    const live = vars(w)
    if (frozen) root.current?.closest<HTMLElement>("[data-frozen-body]")?.style.setProperty("--list-frozen", `${w[first]}px`)
    document.querySelectorAll<HTMLElement>(`[data-list="${CSS.escape(key)}"]`).forEach((list) => {
      list.style.setProperty("--list-cols", live.cols)
      list.style.setProperty("--list-min", live.min)
    })
  }
  const endDrag = () => {
    if (drag.current && drag.current.now !== drag.current.start) writeWidths(key, drag.current.now)
    drag.current = null
    setDragging(null)
  }

  const v = vars(widths)
  const header = (repeated: boolean) => (
    <div
      role="row"
      data-list-header
      aria-hidden={repeated || undefined}
      style={{ marginLeft: indent }}
      className={cn(
        GRID, "group/header items-center text-[11px] leading-[18px] text-ink-muted",
        frozen ? cn(FROZEN_CELL, FROZEN_LINE, "h-[45px] pr-8 [&>*:first-child]:bg-canvas") : "h-7 border-b border-hairline"
      )}
    >
      {lead && <div role="columnheader" className="flex items-center px-2">{!repeated && lead.header}</div>}
      {columns.map((c, i) => (
        <div
          key={c.id}
          role="columnheader"
          data-column={c.id}
          style={c.inset ? { paddingLeft: 8 + c.inset } : undefined}
          className={cn("flex h-full min-w-0 pr-4", frozen ? "items-start pt-4" : "items-center", frozen && i === 0 ? "pl-12" : "relative pl-2")}
        >
          <span className="truncate" title={c.label}>{c.label}</span>
          <div
            role="separator"
            tabIndex={repeated ? -1 : 0}
            aria-orientation="vertical"
            aria-label={`Resize column ${c.label}`}
            aria-valuemin={COLUMN_MIN}
            aria-valuemax={COLUMN_MAX}
            aria-valuenow={widths?.[c.id]}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              e.preventDefault()
              e.currentTarget.setPointerCapture(e.pointerId)
              const start = measure()
              drag.current = { id: c.id, x: e.clientX, start, now: start }
              setDragging(c.id)
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d) return
              d.now = resized(d.start, d.id, e.clientX - d.x)
              preview(d.now)
            }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
              e.preventDefault()
              writeWidths(key, resized(measure(), c.id, e.key === "ArrowRight" ? 10 : -10))
            }}
            className={cn(
              "group/handle absolute inset-y-0 right-0 z-[1] w-4 cursor-ew-resize touch-none opacity-0 outline-none group-hover/header:opacity-100 focus-visible:opacity-100",
              dragging && "opacity-100"
            )}
          >
            <span
              className={cn(
                "absolute left-[3px] h-[21px] w-[3px] rounded-[2px] group-focus-visible/handle:bg-focus",
                frozen ? "top-[14px]" : "top-[2px]",
                dragging === c.id ? "bg-focus" : "bg-ink-placeholder",
                !dragging && "group-hover/handle:bg-focus"
              )}
            />
          </div>
        </div>
      ))}
    </div>
  )

  const list = (
    <div
      ref={root}
      role="table"
      data-slot="data-list"
      data-list={key}
      style={{ "--list-cols": v.cols, "--list-min": v.min, minWidth: `calc(var(--list-min) + ${indent ?? 0}px)` } as React.CSSProperties}
      className={cn("text-body text-ink", className)}
      {...props}
    >
      {group ? (
        <div className="sticky top-0 z-[3] bg-canvas">
          <div className="sticky left-0 w-[var(--list-frozen)] overflow-hidden pt-4">
            <div className="pl-12 text-[11px] leading-[18px] text-ink-muted">{group.label}</div>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="flex h-9 w-full items-center pl-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
            >
              {open ? <CaretDownIcon size={16} /> : <CaretRightIcon size={16} />}
              <span className="ml-2 flex min-w-0">{group.value}</span>
              <span className="ml-1 shrink-0 px-1.5 text-ink-muted tabular-nums">{group.count}</span>
            </button>
          </div>
          {open && header(false)}
        </div>
      ) : (
        <div className={cn(STICKY_HEADER, indent === undefined && "-mt-4")}>{header(false)}</div>
      )}
      <HeaderContext.Provider value={() => header(true)}>
        <FrozenContext.Provider value={frozen}>
          {open && (indent === undefined ? children : <div role="presentation" style={{ marginLeft: indent }}>{children}</div>)}
        </FrozenContext.Provider>
      </HeaderContext.Provider>
    </div>
  )
  // A sub-list sits between the rows of another list, so it needs a row and a cell of its own.
  return indent === undefined ? list : <div role="row"><div role="cell">{list}</div></div>
}

/** Row of a DataList. Its children are DataListCell elements, one per column. */
function DataListRow({
  selected, expandable, className, onClick, onKeyDown, ...props
}: React.ComponentProps<"div"> & {
  selected?: boolean
  /** Taller row (34px) for a DataListTitleCell. */
  expandable?: boolean
}) {
  const frozen = React.useContext(FrozenContext)
  return (
    <div
      role="row"
      aria-selected={selected}
      tabIndex={onClick ? 0 : undefined}
      data-slot="data-list-row"
      onClick={onClick}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        // Enter and Space on the row itself, not on a control inside it.
        if (onClick && !e.defaultPrevented && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          e.currentTarget.click()
        }
      }}
      className={cn(
        GRID, "items-center outline-none",
        onClick && "cursor-pointer focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
        frozen
          ? cn(
              // The first cell covers the cells that scroll under it, so its fills are opaque.
              FROZEN_CELL, FROZEN_LINE, "h-[33px] bg-[var(--row-fill)] pr-8 [--row-fill:var(--color-canvas)] [&>*:first-child]:bg-[var(--row-fill)] [&>*:first-child]:pl-[50px] [&>*:first-child]:leading-[32px]",
              onClick && "hover:[--row-fill:color-mix(in_srgb,#000_4%,var(--color-canvas))]",
              selected && "[--row-fill:color-mix(in_srgb,var(--color-focus)_8%,var(--color-canvas))]"
            )
          : cn(
              "border-b border-hairline transition-colors duration-[85ms] ease-in",
              expandable ? "min-h-[35px]" : "min-h-[33px]",
              onClick && "hover:bg-row-hover",
              selected && "bg-focus/[0.08] hover:bg-focus/[0.1]"
            ),
        className
      )}
      {...props}
    />
  )
}

function DataListCell({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="cell" data-slot="data-list-cell" className={cn("min-w-0 truncate px-2", className)} {...props} />
}

/** Checkbox cell for the `lead` column. The whole cell ticks, so a click just beside the box doesn't open the row. */
function DataListSelectCell({ checked, onCheckedChange, label }: { checked: boolean; onCheckedChange: (checked: boolean) => void; label: string }) {
  return (
    <div role="cell" data-slot="data-list-select-cell" className="flex h-full cursor-pointer items-center px-2"
      onClick={(e) => { e.stopPropagation(); onCheckedChange(!checked) }}>
      <Checkbox checked={checked} aria-label={label} onClick={(e) => e.stopPropagation()} onCheckedChange={(v) => onCheckedChange(v === true)} />
    </div>
  )
}

/** First cell of an expandable row: chevron plus a 17px title. */
function DataListTitleCell({
  open, onOpenChange, label, className, children, ...props
}: React.ComponentProps<"div"> & { open: boolean; onOpenChange: (open: boolean) => void; /** What expands, for screen readers. */ label: string }) {
  return (
    <div role="cell" data-slot="data-list-title-cell" className={cn("flex h-full min-w-0 items-center gap-2.5 px-2", className)} {...props}>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
        onClick={(e) => { e.stopPropagation(); onOpenChange(!open) }}
        className="-ml-1 grid size-6 shrink-0 place-content-center rounded-control outline-none hover:bg-hover focus-visible:shadow-focus"
      >
        {open ? <CaretDownIcon size={16} /> : <CaretRightIcon size={16} />}
      </button>
      <span className="min-w-0 truncate text-[17px] leading-[25.5px] font-medium">{children}</span>
    </div>
  )
}

/** The column headers again, after an expanded row's sub-list when more rows follow. */
function DataListRepeatHeader() {
  const header = React.useContext(HeaderContext)
  return <div className={cn(STICKY_HEADER, "mt-4")}>{header?.()}</div>
}

/** Muted dash for a cell without a value. */
function CellEmpty() {
  return <span data-slot="cell-empty" className="text-ink-muted">–</span>
}

/** Linked records in a cell: chips on one line, or the muted dash. */
function CellChips({ items }: { items: string[] }) {
  if (items.length === 0) return <CellEmpty />
  return <span data-slot="cell-chips" className="flex items-center gap-1">{items.map((x, i) => <LinkChip key={`${x}-${i}`}>{x}</LinkChip>)}</span>
}

export {
  DataList, DataListRow, DataListCell, DataListSelectCell, DataListTitleCell, DataListRepeatHeader, CellEmpty, CellChips,
}
