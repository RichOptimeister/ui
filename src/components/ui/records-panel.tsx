"use client"

import * as React from "react"
import { XIcon } from "@phosphor-icons/react"
import { CellValue } from "./cell-value"
import { CompactSelect } from "./compact-select"
import type { FieldDef, RecordData } from "../../lib/records"
import { cn } from "../../lib/utils"

// "See records" panel at the right of a calendar or timeline: the records that have no dates yet. MEASURED 31 Dec 2026: 300px, hairline
// at the left, a 24px select and an X, then the list; when it is empty, a link shows all records.
// GUESS: the look of the record rows.
function RecordsPanel({
  records, dateField, titleField, detailField, onOpen, onClose, className,
}: { records: RecordData[]; dateField: FieldDef; titleField: FieldDef; detailField?: FieldDef; onOpen?: (id: string) => void; onClose: () => void; className?: string }) {
  const [show, setShow] = React.useState("without")
  const list = show === "all" ? records : records.filter((r) => !r.fields[dateField.id])
  return (
    <aside data-slot="records-panel" aria-label="Records" className={cn("flex w-[300px] shrink-0 flex-col border-l border-hairline bg-canvas text-body text-ink", className)}>
      <div className="mx-2 flex h-12 shrink-0 items-center justify-between border-b border-hairline">
        <CompactSelect aria-label="Records to show" value={show} onValueChange={setShow} options={[{ value: "without", label: "Without dates" }, { value: "all", label: "All records" }]} className="h-6 rounded-control border-0 text-[11px] leading-5 shadow-field" />
        <button type="button" aria-label="Close" onClick={onClose} className="grid size-7 cursor-pointer place-content-center rounded-control outline-none hover:bg-hover focus-visible:shadow-focus"><XIcon className="size-3.5" /></button>
      </div>
      {list.length ? (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
          {list.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onOpen?.(r.id)} className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-control p-2 text-left shadow-field outline-none hover:shadow-field-hover focus-visible:shadow-focus">
                <span className="truncate font-medium">{String(r.fields[titleField.id] ?? "") || "Unnamed record"}</span>
                {detailField && <CellValue field={detailField} value={r.fields[detailField.id]} />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 pt-20 text-center">
          <p className="text-[15px]">No records found</p>
          <p className="opacity-50">No records found with current filters.</p>
          {show !== "all" && records.length > 0 && <button type="button" onClick={() => setShow("all")} className="cursor-pointer rounded-chip font-medium text-focus outline-none hover:underline focus-visible:shadow-focus">View {records.length} results for all records</button>}
        </div>
      )}
    </aside>
  )
}

export { RecordsPanel }
