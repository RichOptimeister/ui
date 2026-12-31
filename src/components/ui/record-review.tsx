"use client"

import * as React from "react"
import { CaretDownIcon, CaretUpIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { CellValue } from "./cell-value"
import { valueText, type AttachmentValue, type FieldDef, type RecordData } from "../../lib/records"
import { cn } from "../../lib/utils"

// Record review page: a list at the left, the chosen record at the right. MEASURED 31 Dec 2026: list 359px with the page name
// (17px/600), three icon buttons, a 34px tinted search box and 96px rows (72x64 picture, 13px/500 title, one field); the record
// has up and down buttons, a 31px/675 title, a hairline and labels in a 160px column. On a phone only one of the two shows.
function RecordReview({
  title, tools, records, titleField, detailField, coverField, value, onValueChange, children, className,
}: {
  title: React.ReactNode
  /** Filter, sort and field buttons above the search box. */
  tools?: React.ReactNode
  records: RecordData[]
  titleField: FieldDef
  detailField?: FieldDef
  /** Adds the pictures. */
  coverField?: FieldDef
  value: string | null
  onValueChange: (id: string | null) => void
  /** The chosen record: RecordReviewField rows. */
  children?: React.ReactNode
  className?: string
}) {
  const [query, setQuery] = React.useState("")
  const list = React.useRef<HTMLDivElement>(null)
  const q = query.trim().toLowerCase()
  const shown = q ? records.filter((r) => [titleField, ...(detailField ? [detailField] : [])].some((f) => valueText(f, r.fields[f.id]).toLowerCase().includes(q))) : records
  const at = shown.findIndex((r) => r.id === value)
  const record = records.find((r) => r.id === value)
  const go = (i: number) => {
    if (!shown[i]) return
    onValueChange(shown[i].id)
    ;(list.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" })
  }
  const nav = "grid size-8 cursor-pointer place-content-center rounded-control outline-none hover:bg-hover focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-25"
  return (
    <div data-slot="record-review" className={cn("flex min-h-0 min-w-0 flex-1 bg-canvas text-body text-ink", className)}>
      <div className={cn("w-full shrink-0 flex-col border-r border-hairline md:flex md:w-[360px]", record ? "hidden" : "flex")}>
        <div className="px-4 pt-4 pb-2.5 shadow-[0_1px_0_var(--color-hairline)]">
          <h1 className="truncate pl-2 text-[17px] leading-[23px] font-semibold" style={{ fontFamily: "inherit" }}>{title}</h1>
          {tools && <div className="mt-[15px] flex justify-end gap-2.5">{tools}</div>}
          <label className="mt-[11px] flex h-[34px] items-center gap-1 rounded-control bg-surface-subtle px-3 focus-within:shadow-focus">
            <MagnifyingGlassIcon className="size-4 shrink-0" />
            <input aria-label="Search" placeholder="Search…" value={query} onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-muted" />
          </label>
        </div>
        <div
          ref={list} role="listbox" aria-label="Records" tabIndex={0} className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-focus)]"
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); go(at + 1) } if (e.key === "ArrowUp") { e.preventDefault(); go(at < 0 ? 0 : at - 1) } }}
        >
          {shown.map((r) => {
            const cover = coverField && (r.fields[coverField.id] as AttachmentValue[] | undefined)?.[0]?.thumbnailUrl
            return (
              <div key={r.id} role="option" aria-selected={r.id === value} onClick={() => onValueChange(r.id)} className={cn("flex h-24 cursor-pointer gap-4 border-b border-black/5 px-4 pt-[15px]", r.id === value ? "bg-hover" : "hover:bg-row-hover")}>
                {coverField && (cover
                  ? <img src={cover} alt="" className="h-16 w-[72px] shrink-0 rounded-control border border-stack-header object-cover" />
                  : <span aria-hidden className="h-16 w-[72px] shrink-0 rounded-control bg-collaborator" />)}
                <div className="min-w-0 pt-px">
                  <div className="truncate pb-2 leading-[18px] font-medium">{valueText(titleField, r.fields[titleField.id]) || "Unnamed record"}</div>
                  {detailField && <CellValue field={detailField} value={r.fields[detailField.id]} />}
                </div>
              </div>
            )
          })}
          {shown.length === 0 && <p className="p-6 text-center text-ink-muted">No records</p>}
        </div>
      </div>
      <div className={cn("min-w-0 flex-1 overflow-y-auto px-6 pt-4 pb-12 md:block md:px-[72px]", !record && "hidden")}>
        {record ? (
          <>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous record" disabled={at <= 0} onClick={() => go(at - 1)} className={nav}><CaretUpIcon className="size-3.5" /></button>
              <button type="button" aria-label="Next record" disabled={at < 0 || at >= shown.length - 1} onClick={() => go(at + 1)} className={nav}><CaretDownIcon className="size-3.5" /></button>
              <button type="button" onClick={() => onValueChange(null)} className="ml-auto cursor-pointer rounded-chip px-2 text-focus outline-none focus-visible:shadow-focus md:hidden">All records</button>
            </div>
            <h2 className="mt-12 border-b border-black/5 pb-4 text-record-title break-words">{valueText(titleField, record.fields[titleField.id]) || "Unnamed record"}</h2>
            <div className="mt-8 flex flex-col gap-3">{children}</div>
          </>
        ) : <p className="pt-40 text-center text-ink-muted">No record selected</p>}
      </div>
    </div>
  )
}

/** A label in the 160px column and its value. Empty values show "–". */
function RecordReviewField({ label, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div data-slot="record-review-field" className={cn("flex min-h-[22px]", className)} {...props}>
      <div className="w-40 shrink-0 pr-2 font-medium">{label}</div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export { RecordReview, RecordReviewField }
