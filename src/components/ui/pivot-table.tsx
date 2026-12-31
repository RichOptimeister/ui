"use client"

import { CellValue } from "./cell-value"
import { formatNumber, groupRecords, valueText, type FieldDef, type RecordData } from "../../lib/records"
import { cn } from "../../lib/utils"

// Pivot table of a dashboard: one field down, one across, totals at the end. MEASURED 31 Dec 2026: 44px rows, first column 200px with
// 24px padding, #d1d1d1 lines around the headers and 10% lines inside, numbers at the right, empty cells a small grey dash,
// totals semibold. Put it in a ChartCard with className="h-auto" and no padding (see the demo), or on its own.
function PivotTable({
  records, rowField, columnField, valueField, summary = "sum", onOpenCell, className,
}: {
  records: RecordData[]
  rowField: FieldDef
  columnField: FieldDef
  /** Leave out to count records. */
  valueField?: FieldDef
  summary?: "sum" | "average"
  /** Click on a number: gets the records behind it. */
  onOpenCell?: (records: RecordData[]) => void
  className?: string
}) {
  const asc = (f: FieldDef) => groupRecords(records, { fieldId: f.id, descending: false }, [f])
  const rows = asc(rowField), columns = asc(columnField)
  const calc = (list: RecordData[]) => {
    if (!valueField) return String(list.length)
    const n = list.map((r) => Number(r.fields[valueField.id]) || 0), sum = n.reduce((a, b) => a + b, 0)
    return formatNumber(valueField, summary === "sum" ? sum : sum / (n.length || 1))
  }
  const totalName = !valueField ? "Count" : summary === "sum" ? "Sum" : "Average"
  const cell = "h-11 p-0 border-b border-hairline px-3 text-right tabular-nums"
  const value = (list: RecordData[]) => {
    if (!list.length) return <span aria-label="Empty" className="ml-auto block h-1.5 w-6 rounded-control bg-collaborator" />
    if (!onOpenCell) return calc(list)
    return <button type="button" onClick={() => onOpenCell(list)} className="cursor-pointer rounded-chip outline-none hover:underline focus-visible:shadow-focus">{calc(list)}</button>
  }
  const head = (f: FieldDef, v: unknown) => <CellValue field={f} value={v} empty={<span className="text-ink-muted">(Empty)</span>} className={f.type === "singleSelect" ? "inline-flex" : undefined} />
  return (
    <div data-slot="pivot-table" className={cn("overflow-x-auto text-body text-ink", className)}>
      {/* Fixed columns ignore a cell's min-width, so the table itself is at least 200px plus 112px per column. */}
      <table className="w-full table-fixed border-separate border-spacing-0" style={{ minWidth: 200 + 112 * (columns.length + 1) }}>
        <thead>
          <tr>
            <th scope="col" className="h-11 p-0 w-[200px] border-r border-b border-grid-line pr-3 pl-6 text-left font-medium">{rowField.name}, {columnField.name}</th>
            {columns.map((c, i) => <th key={c.key} scope="col" aria-label={valueText(columnField, c.value) || "Empty"} className={cn("h-11 p-0 border-b border-grid-line px-3 text-right font-normal", i === columns.length - 1 && "border-r")}>{head(columnField, c.value)}</th>)}
            <th scope="col" className="h-11 p-0 border-b border-grid-line pr-4 pl-3 text-right font-semibold">{totalName}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row" className="h-11 p-0 border-r border-b border-hairline border-r-grid-line pr-3 pl-6 text-left font-normal">{head(rowField, r.value)}</th>
              {columns.map((c, i) => <td key={c.key} className={cn(cell, "border-r", i === columns.length - 1 && "border-r-grid-line")}>{value(r.records.filter((x) => c.records.includes(x)))}</td>)}
              <td className={cn(cell, "pr-4 font-semibold")}>{calc(r.records)}</td>
            </tr>
          ))}
          <tr>
            <th scope="row" className="h-11 p-0 border-r border-b border-hairline border-r-grid-line pl-6 text-left font-semibold">{totalName}</th>
            {columns.map((c, i) => <td key={c.key} className={cn(cell, "border-r border-r-transparent font-semibold", i === columns.length - 1 && "border-r-grid-line")}>{calc(c.records)}</td>)}
            <td className={cn(cell, "pr-4 font-semibold")}>{calc(records)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export { PivotTable }
