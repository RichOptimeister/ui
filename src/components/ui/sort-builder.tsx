"use client"

import * as React from "react"
import { ArrowCounterClockwiseIcon, CheckIcon, DotsSixVerticalIcon, DotsThreeIcon, TrashIcon, XIcon } from "@phosphor-icons/react"
import { CompactSelect } from "./compact-select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { FieldIcon } from "./field-icon"
import { orderLabels, type FieldDef, type GroupRule, type SortRule } from "../../lib/records"
import { cn } from "../../lib/utils"

// What opens under Group and Sort in Airtable's toolbar. MEASURED 31 Dec 2026. Empty: a 300px list of field names, 34px rows.
// With rules: 28px rows (a 240px field select, a 120px order select, then the buttons), a hairline, the remaining fields to add one
// more, and a blue Reset at the bottom right. Group is 508px wide and shows field icons and a "..." menu; Sort is 488px.
// Put it in <ToolbarPopoverContent size="auto">. Drag the dots, or press the arrow keys on them, to reorder.

/** Moves an item in a list. */
function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

const smallButton = "grid cursor-pointer place-content-center rounded-chip outline-none hover:bg-hover focus-visible:shadow-focus"

function RuleBuilder<R extends SortRule>({
  fields, value, onValueChange, kind,
}: { fields: FieldDef[]; value: R[]; onValueChange: (rules: R[]) => void; kind: "sort" | "group" }) {
  const group = kind === "group"
  const [dragged, setDragged] = React.useState<number | null>(null)
  const moved = React.useRef(false)
  const left = fields.filter((f) => !value.some((r) => r.fieldId === f.id))
  const set = (i: number, patch: Partial<GroupRule>) => onValueChange(value.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const reorder = (e: React.DragEvent, i: number) => {
    if (dragged === null) return
    e.preventDefault()
    if (dragged !== i) { onValueChange(move(value, dragged, i)); setDragged(i); moved.current = true }
  }
  const add = (id: string) => onValueChange([...value, { fieldId: id, descending: false } as R])
  const list = (
    <div role="group" aria-label={group ? "Group by" : "Sort by"} className="flex flex-col">
      {left.map((f) => (
        <button key={f.id} type="button" onClick={() => add(f.id)} className="h-[34px] shrink-0 cursor-pointer truncate rounded-chip px-2 text-left leading-[18px] outline-none hover:bg-hover focus-visible:bg-hover">{f.name}</button>
      ))}
    </div>
  )
  if (!value.length) return <div data-slot={`${kind}-builder`} className="w-[300px] p-3 text-body text-ink">{list}</div>
  return (
    <div data-slot={`${kind}-builder`} className={cn("pb-3 text-body text-ink", group ? "w-[508px]" : "w-[488px]")}>
      <div className={cn("flex flex-col gap-2", group ? "px-5 pt-4" : "px-6 pt-3")}>
        {value.map((r, i) => {
          const field = fields.find((f) => f.id === r.fieldId)
          if (!field) return null
          const options = fields.filter((f) => f.id === r.fieldId || !value.some((x) => x.fieldId === f.id))
            .map((f) => ({ value: f.id, label: f.name, icon: <FieldIcon type={f.type} /> }))
          const [up, down] = orderLabels(field.type)
          return (
            <div
              key={r.fieldId}
              className={cn("flex h-7 items-center", dragged === i && "opacity-50")}
              onDragEnter={(e) => { if (dragged !== null) e.preventDefault() }}
              onDragOver={(e) => reorder(e, i)}
              // A quick drop can come without a dragover on this row.
              onDrop={(e) => { e.preventDefault(); if (!moved.current) reorder(e, i) }}
            >
              <CompactSelect aria-label={group ? "Group by field" : "Sort by field"} showIcon={group} className="w-60" options={options} value={r.fieldId} onValueChange={(fieldId) => set(i, { fieldId })} searchPlaceholder="Find a field" />
              <CompactSelect aria-label={`Order of ${field.name}`} className="ml-3 w-[120px]" value={r.descending ? "down" : "up"} onValueChange={(v) => set(i, { descending: v === "down" })} options={[{ value: "up", label: up }, { value: "down", label: down }]} />
              <span className="ml-3 flex items-center">
                {group ? (
                  <>
                    <GroupMenu showEmpty={!!(r as GroupRule).showEmpty} onChange={(showEmpty) => set(i, { showEmpty })} />
                    <button type="button" aria-label={`Stop grouping by ${field.name}`} onClick={() => onValueChange(value.filter((_, j) => j !== i))} className={cn(smallButton, "size-7 text-ink-muted")}><TrashIcon className="size-4" /></button>
                  </>
                ) : (
                  <button type="button" aria-label={`Stop sorting by ${field.name}`} onClick={() => onValueChange(value.filter((_, j) => j !== i))} className={cn(smallButton, "size-7 text-ink-muted")}><XIcon className="size-3.5" /></button>
                )}
                <button
                  type="button"
                  aria-label={`Move ${field.name}, ${i + 1} of ${value.length}`}
                  draggable
                  onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", field.name); moved.current = false; setDragged(i) }}
                  onDragEnd={() => setDragged(null)}
                  onKeyDown={(e) => {
                    const to = i + (e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0)
                    if (to !== i && to >= 0 && to < value.length) { e.preventDefault(); onValueChange(move(value, i, to)) }
                  }}
                  className={cn(smallButton, "size-7 cursor-grab opacity-50")}
                ><DotsSixVerticalIcon className="size-4" /></button>
              </span>
            </div>
          )
        })}
      </div>
      <div className={cn("mx-4 mb-2 h-px bg-black/5", group ? "mt-4" : "mt-[18px]")} />
      {left.length > 0 && <div className="px-3">{list}</div>}
      <div className="mt-[3px] flex justify-end px-3">
        <button type="button" onClick={() => onValueChange([])} className="flex h-8 cursor-pointer items-center gap-2 rounded-control px-3 leading-[22px] text-focus outline-none hover:bg-hover focus-visible:shadow-focus">
          <ArrowCounterClockwiseIcon className="size-3.5" />Reset
        </button>
      </div>
    </div>
  )
}

function GroupMenu({ showEmpty, onChange }: { showEmpty: boolean; onChange: (showEmpty: boolean) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label="More options" className={cn(smallButton, "size-6 text-ink-muted")}><DotsThreeIcon className="size-4" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[232px]">
        {[false, true].map((show) => (
          <DropdownMenuItem key={String(show)} onSelect={() => onChange(show)}>
            {show ? "Show" : "Hide"} groups with no records
            {show === showEmpty && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SortBuilder(props: { fields: FieldDef[]; value: SortRule[]; onValueChange: (rules: SortRule[]) => void }) {
  return <RuleBuilder kind="sort" {...props} />
}

function GroupBuilder(props: { fields: FieldDef[]; value: GroupRule[]; onValueChange: (rules: GroupRule[]) => void }) {
  return <RuleBuilder kind="group" {...props} />
}

export { SortBuilder, GroupBuilder }
