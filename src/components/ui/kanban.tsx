"use client"

import * as React from "react"
import { PlusIcon } from "@phosphor-icons/react"
import { CellValue } from "./cell-value"
import { CardField, KanbanCard, KanbanStack } from "./view-cards"
import { formatNumber, isEmptyValue, type AttachmentValue, type FieldDef, type RecordData } from "../../lib/records"
import { RecordMenu } from "./record-menu"
import { cn } from "../../lib/utils"

// Kanban page: one column per choice of a single select, cards to drag between them, an optional total per column.
// MEASURED 31 Dec 2026 (see view-cards.tsx for the card); footer 31px. Records without a choice sit in "Uncategorized", first.
// Moving also works from the keyboard: Alt + left or right arrow on a card (GUESS: Airtable has no keys for it).
function Kanban({
  records, stackField, titleField, cardFields = [], coverField, sumField, onOpen, recordMenu, onMove, onAdd, className,
}: {
  records: RecordData[]
  stackField: FieldDef
  titleField: FieldDef
  cardFields?: FieldDef[]
  coverField?: FieldDef
  /** Adds the footer with this number field's total per column. */
  sumField?: FieldDef
  onOpen?: (id: string) => void
  /** Right-click actions per record, for example { onDelete }. */
  recordMenu?: (record: RecordData) => Omit<React.ComponentProps<typeof RecordMenu>, "children">
  /** Leave out to turn dragging off. */
  onMove?: (id: string, choiceId: string | null) => void
  onAdd?: (choiceId: string | null) => void
  className?: string
}) {
  const [dragged, setDragged] = React.useState<string | null>(null)
  const [over, setOver] = React.useState<string | null>(null)
  const footer = React.useRef<HTMLDivElement>(null)
  const stacks = [{ id: null, name: "Uncategorized", color: undefined }, ...(stackField.choices ?? [])]
    .map((c) => ({ ...c, records: records.filter((r) => (c.id === null ? isEmptyValue(r.fields[stackField.id]) : r.fields[stackField.id] === c.id)) }))
  return (
    <div data-slot="kanban" className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-canvas", className)}>
      <div className="flex min-h-0 flex-1 overflow-x-auto" onScroll={(e) => { if (footer.current) footer.current.scrollLeft = e.currentTarget.scrollLeft }}>
        {stacks.map((s, si) => (
          <KanbanStack
            key={s.id ?? "none"}
            aria-label={`${s.name}, ${s.records.length} records`}
            title={s.name}
            color={s.color}
            count={s.records.length}
            className={cn("transition-colors", dragged && over === String(s.id) && "bg-surface-subtle")}
            onDragEnter={(e) => { if (dragged) e.preventDefault() }} // Without this a quick drop is refused.
            onDragOver={(e) => { if (dragged) { e.preventDefault(); setOver(String(s.id)) } }}
            onDrop={(e) => { if (!dragged) return; e.preventDefault(); onMove?.(dragged, s.id); setDragged(null) }}
          >
            {s.records.map((r) => {
              const title = String(r.fields[titleField.id] ?? "") || "Unnamed record"
              const cover = coverField && (r.fields[coverField.id] as AttachmentValue[] | undefined)?.[0]?.thumbnailUrl
              return (
                <RecordMenu key={r.id} {...recordMenu?.(r)}>
                <KanbanCard
                  title={title}
                  cover={cover && <img src={cover} alt="" draggable={false} />}
                  draggable={!!onMove}
                  className={dragged === r.id ? "opacity-50" : undefined}
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", title); setDragged(r.id) }}
                  onDragEnd={() => { setDragged(null); setOver(null) }}
                  onClick={() => onOpen?.(r.id)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return
                    if (e.key === "Enter") onOpen?.(r.id)
                    const to = stacks[si + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0)]
                    if (e.altKey && onMove && to && to !== s) { e.preventDefault(); onMove(r.id, to.id) }
                  }}
                >
                  {cardFields.map((f) => (isEmptyValue(r.fields[f.id]) ? null : <CardField key={f.id} label={f.name}><CellValue field={f} value={r.fields[f.id]} className={f.type === "percent" ? "mt-[7px]" : undefined} /></CardField>))}
                </KanbanCard>
                </RecordMenu>
              )
            })}
            {s.records.length === 0 && <p className="py-3.5 text-center text-[11px] leading-[18px] text-ink-muted">No records</p>}
            {onAdd && <button type="button" onClick={() => onAdd(s.id)} className="mx-auto mt-0.5 flex h-8 w-full cursor-pointer items-center gap-1 rounded-chip px-[22px] text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus"><PlusIcon className="size-3.5" />Add record</button>}
          </KanbanStack>
        ))}
      </div>
      {sumField && (
        <div className="flex h-[31px] shrink-0 border-t border-hairline text-ink-subtle">
          <div className="grid w-14 shrink-0 place-content-center border-r border-hairline text-[11px]">Sum</div>
          <div ref={footer} className="-ml-14 flex min-w-0 flex-1 overflow-hidden">
            {stacks.map((s) => (
              <div key={s.id ?? "none"} className="flex w-[290px] shrink-0 items-center justify-end pr-4 text-body font-medium tabular-nums">
                {formatNumber(sumField, s.records.reduce((n, r) => n + (Number(r.fields[sumField.id]) || 0), 0))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export { Kanban }
