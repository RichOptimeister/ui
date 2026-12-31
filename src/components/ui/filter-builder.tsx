"use client"

import * as React from "react"
import { DotsSixVerticalIcon, PlusIcon, QuestionIcon, TrashIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { Checkbox } from "./checkbox"
import { CompactSelect } from "./compact-select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { FieldIcon } from "./field-icon"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"
import {
  isFilterGroup, operatorTakesValue, operatorsFor, toDate, toDay, type FieldDef, type FilterCondition, type FilterGroup, type FilterNode,
} from "../../lib/records"
import { cn } from "../../lib/utils"

// What opens under Filter in Airtable's toolbar. MEASURED 31 Dec 2026: "Filter" 13px/500 muted, a hairline, one 32px row per
// condition with 8px between them: a 72px word (Where, then an and/or select), and one bordered box with the field (125px), the operator
// (125px), the value (140px, or 250px for a select), delete and drag. Groups sit in a tinted box and can be nested two deep.
// The popover grows with its content: 332px empty, about 590 to 792px with conditions. Put it in <ToolbarPopoverContent size="auto">.
// Not here: Airtable's "Describe how to filter this view" AI box; pass your own as `header`.
// Drag the dots onto another row or group to move a condition; the arrow keys move it within its group.

const newId = () => Math.random().toString(36).slice(2, 10)
const emptyFilter = (): FilterGroup => ({ id: "root", conjunction: "and", filters: [] })
const newGroup = (): FilterGroup => ({ id: newId(), conjunction: "or", filters: [] }) // "Any of", as in Airtable
const newCondition = (field: FieldDef): FilterCondition => ({ id: newId(), fieldId: field.id, operator: operatorsFor(field.type)[0] })

// ---------- Changes to the tree ----------
const mapGroups = (g: FilterGroup, fn: (g: FilterGroup) => FilterGroup): FilterGroup =>
  fn({ ...g, filters: g.filters.map((n) => (isFilterGroup(n) ? mapGroups(n, fn) : n)) })
const update = (root: FilterGroup, id: string, patch: object) =>
  mapGroups(root, (g) => ({ ...g, ...(g.id === id ? patch : {}), filters: g.filters.map((n) => (n.id === id ? { ...n, ...patch } : n)) }))
const remove = (root: FilterGroup, id: string) => mapGroups(root, (g) => ({ ...g, filters: g.filters.filter((n) => n.id !== id) }))
const insert = (root: FilterGroup, groupId: string, node: FilterNode, index = Infinity) =>
  mapGroups(root, (g) => (g.id === groupId ? { ...g, filters: [...g.filters.slice(0, index), node, ...g.filters.slice(index)] } : g))
const find = (g: FilterGroup, id: string): FilterNode | undefined => {
  for (const n of g.filters) {
    if (n.id === id) return n
    const inner = isFilterGroup(n) && find(n, id)
    if (inner) return inner
  }
}

type Context = {
  fields: FieldDef[]
  root: FilterGroup
  onChange: (root: FilterGroup) => void
  dragged: string | null
  setDragged: (id: string | null) => void
}

const iconButton = "grid size-8 shrink-0 cursor-pointer place-content-center text-ink outline-none hover:bg-hover focus-visible:shadow-focus"

function DragHandle({ id, group, index, ctx, className }: { id: string; group: FilterGroup; index: number; ctx: Context; className?: string }) {
  return (
    <button
      type="button"
      aria-label={`Move, ${index + 1} of ${group.filters.length}`}
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); ctx.setDragged(id) }}
      onDragEnd={() => ctx.setDragged(null)}
      onKeyDown={(e) => {
        const to = index + (e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0)
        if (to === index || to < 0 || to >= group.filters.length) return
        e.preventDefault()
        ctx.onChange(insert(remove(ctx.root, id), group.id, group.filters[index], to))
      }}
      className={cn(iconButton, "cursor-grab text-ink-muted", className)}
    ><DotsSixVerticalIcon className="size-4" /></button>
  )
}

function ValueCell({ field, node, set }: { field: FieldDef; node: FilterCondition; set: (value: unknown) => void }) {
  const { type } = field
  const label = `Value for ${field.name}`
  if (type === "checkbox") {
    return <CompactSelect variant="cell" aria-label={label} className="w-[140px]" value={node.value ? "on" : "off"} onValueChange={(v) => set(v === "on")} options={[{ value: "on", label: "☑ Checked" }, { value: "off", label: "☐ Unchecked" }]} />
  }
  if (type === "singleSelect" || type === "multiSelect") {
    const choices = field.choices ?? []
    const many = type === "multiSelect" || node.operator.endsWith("any of") || node.operator.endsWith("none of")
    const ids = ([] as string[]).concat((node.value as string | string[] | undefined) ?? [])
    const chosen = choices.filter((c) => ids.includes(c.id))
    const options = choices.map((c) => ({ value: c.id, text: c.name, label: <ChoicePill color={c.color}>{c.name}</ChoicePill> }))
    if (!many) return <CompactSelect variant="cell" aria-label={label} className="w-[250px]" placeholder="Select an option" searchPlaceholder="Find an option" value={ids[0]} onValueChange={set} options={options} />
    return (
      <CompactSelect
        variant="cell" keepOpen aria-label={label} className="w-[250px]" placeholder="Select an option" searchPlaceholder="Find an option"
        display={chosen.length ? <span className="flex gap-1">{chosen.map((c) => <ChoicePill key={c.id} color={c.color}>{c.name}</ChoicePill>)}</span> : undefined}
        onValueChange={(id) => set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])}
        options={options.map((o) => ({ ...o, icon: <Checkbox tabIndex={-1} aria-hidden checked={ids.includes(o.value)} className="pointer-events-none mr-1" /> }))}
      />
    )
  }
  const date = type === "date" || type === "dateTime"
  return (
    <input
      aria-label={label}
      type={date ? "date" : "text"} // GUESS: the browser's own date box; Airtable has a list with "today", "one week ago"...
      inputMode={["number", "currency", "percent", "rating", "duration"].includes(type) ? "decimal" : undefined}
      placeholder="Enter a value"
      value={date ? (toDate(node.value) ? toDay(toDate(node.value)!) : "") : String(node.value ?? "")}
      onChange={(e) => set(e.target.value)}
      className="h-full w-[140px] bg-transparent px-2 leading-[18px] outline-none placeholder:text-ink-muted focus-visible:shadow-focus"
    />
  )
}

function ConditionRow({ node, group, index, ctx }: { node: FilterCondition; group: FilterGroup; index: number; ctx: Context }) {
  const field = ctx.fields.find((f) => f.id === node.fieldId) ?? ctx.fields[0]
  const set = (patch: Partial<FilterCondition>) => ctx.onChange(update(ctx.root, node.id, patch))
  return (
    <div data-slot="filter-condition" className="flex h-8 w-max items-stretch divide-x divide-hairline overflow-hidden rounded-chip border border-hairline bg-canvas leading-[18px]">
      <CompactSelect
        variant="cell" aria-label="Field" className="w-[125px]" showIcon={false} searchPlaceholder="Find a field"
        value={field.id}
        onValueChange={(id) => {
          const next = ctx.fields.find((f) => f.id === id)
          if (next && id !== field.id) set({ fieldId: id, operator: operatorsFor(next.type)[0], value: undefined })
        }}
        options={ctx.fields.map((f) => ({ value: f.id, label: f.name, icon: <FieldIcon type={f.type} /> }))}
      />
      <CompactSelect
        variant="cell" aria-label="Operator" className="w-[125px]" searchPlaceholder="Find an operator"
        value={node.operator}
        onValueChange={(operator) => set({ operator, ...(Array.isArray(node.value) !== /any of|none of|all of|exactly/.test(operator) && { value: undefined }) })}
        options={operatorsFor(field.type).map((o) => ({ value: o, label: o }))}
      />
      {operatorTakesValue(node.operator) && <ValueCell key={field.id} field={field} node={node} set={(value) => set({ value })} />}
      <button type="button" aria-label="Delete condition" onClick={() => ctx.onChange(remove(ctx.root, node.id))} className={iconButton}><TrashIcon className="size-4" /></button>
      <DragHandle id={node.id} group={group} index={index} ctx={ctx} />
    </div>
  )
}

function Rows({ group, depth, ctx }: { group: FilterGroup; depth: number; ctx: Context }) {
  // Only between groups: a group can't be dropped into itself.
  const node = ctx.dragged ? find(ctx.root, ctx.dragged) : undefined
  const allowed = node && node.id !== group.id && !(isFilterGroup(node) && (depth > 0 || find(node, group.id)))
  const drop = (e: React.DragEvent, index?: number) => {
    if (!allowed || !node) return
    e.preventDefault()
    e.stopPropagation()
    ctx.setDragged(null)
    const target = index === undefined ? undefined : group.filters[index]
    if (target?.id === node.id) return
    const without = remove(ctx.root, node.id)
    const here = group.id === without.id ? without : (find(without, group.id) as FilterGroup)
    const at = target ? here.filters.findIndex((n) => n.id === target.id) : -1
    const from = group.filters.findIndex((n) => n.id === node.id)
    ctx.onChange(insert(without, group.id, node, at < 0 ? undefined : from >= 0 && from < index! ? at + 1 : at))
  }
  const over = (e: React.DragEvent) => { if (allowed) { e.preventDefault(); e.stopPropagation() } }
  return (
    <div className="flex h-full flex-col gap-2" onDragEnter={over} onDragOver={over} onDrop={(e) => drop(e)}>
      {group.filters.map((n, i) => (
        <div key={n.id} className={cn("flex items-start", ctx.dragged === n.id && "opacity-50")} onDragEnter={over} onDragOver={over} onDrop={(e) => drop(e, i)}>
          <div className="flex h-8 w-[72px] shrink-0 items-center leading-[18px]">
            {i === 0 && <span className="pl-4">Where</span>}
            {i === 1 && <CompactSelect aria-label="Match all or any" className="ml-2 h-8 w-14 gap-0.5 px-[7px]" value={group.conjunction} onValueChange={(v) => ctx.onChange(update(ctx.root, group.id, { conjunction: v }))} options={[{ value: "and", label: "and" }, { value: "or", label: "or" }]} />}
            {i > 1 && <span className="pl-4">{group.conjunction}</span>}
          </div>
          {isFilterGroup(n) ? <GroupBox node={n} group={group} index={i} depth={depth + 1} ctx={ctx} /> : <ConditionRow node={n} group={group} index={i} ctx={ctx} />}
        </div>
      ))}
    </div>
  )
}

function GroupBox({ node, group, index, depth, ctx }: { node: FilterGroup; group: FilterGroup; index: number; depth: number; ctx: Context }) {
  const add = (n: FilterNode) => ctx.onChange(insert(ctx.root, node.id, n))
  return (
    <div data-slot="filter-group" className="relative min-w-[680px] flex-1 rounded-chip border border-hairline bg-surface-subtle">
      <div className="flex h-8 items-center pl-4 leading-[18px] text-ink-muted">
        <span className="flex-1 truncate">
          {node.filters.length === 0 ? "Drag conditions here to add them to this group" : `${node.conjunction === "or" ? "Any" : "All"} of the following are true…`}
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><button type="button" aria-label="Add to this group" className={cn(iconButton, "text-ink-muted")}><PlusIcon className="size-4" /></button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => add(newCondition(ctx.fields[0]))}>Add condition</DropdownMenuItem>
            {depth < 2 && <DropdownMenuItem onSelect={() => add(newGroup())}>Add condition group</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
        <button type="button" aria-label="Delete group" onClick={() => ctx.onChange(remove(ctx.root, node.id))} className={iconButton}><TrashIcon className="size-4" /></button>
        <DragHandle id={node.id} group={group} index={index} ctx={ctx} />
      </div>
      {/* While something is dragged, all of an empty group takes the drop, not just the strip under its header. */}
      <div className={cn(node.filters.length ? "pt-1 pr-2 pb-2" : "pb-px", !node.filters.length && ctx.dragged && ctx.dragged !== node.id && "absolute inset-0")}><Rows group={node} depth={depth} ctx={ctx} /></div>
    </div>
  )
}

function FilterBuilder({
  fields, value, onValueChange, header, className,
}: { fields: FieldDef[]; value: FilterGroup; onValueChange: (value: FilterGroup) => void; header?: React.ReactNode; className?: string }) {
  const [dragged, setDragged] = React.useState<string | null>(null)
  const ctx: Context = { fields, root: value, onChange: onValueChange, dragged, setDragged }
  const add = "flex cursor-pointer items-center gap-1 rounded-chip leading-[18px] font-medium text-ink-muted outline-none hover:text-focus focus-visible:shadow-focus"
  return (
    <div data-slot="filter-builder" className={cn("w-max min-w-[332px] p-4 text-body text-ink", className)}>
      <div className="border-b border-hairline pb-2 font-medium leading-[16.25px] text-ink-muted">Filter</div>
      {header && <div className="mt-3">{header}</div>}
      <div className="py-4">
        {value.filters.length ? <Rows group={value} depth={0} ctx={ctx} /> : <p className="leading-[18px] opacity-50">No filter conditions are applied</p>}
      </div>
      <div className="flex items-center gap-4">
        <button type="button" className={add} onClick={() => onValueChange(insert(value, value.id, newCondition(fields[0])))}><PlusIcon className="size-3" weight="bold" />Add condition</button>
        <span className="flex items-center gap-2">
          <button type="button" className={add} onClick={() => onValueChange(insert(value, value.id, newGroup()))}><PlusIcon className="size-3" weight="bold" />Add condition group</button>
          <Tooltip>
            <TooltipTrigger asChild><button type="button" aria-label="About condition groups" className="rounded-full opacity-75 outline-none focus-visible:shadow-focus"><QuestionIcon className="size-4" /></button></TooltipTrigger>
            <TooltipContent>A group matches when all or any of its conditions do.</TooltipContent>
          </Tooltip>
        </span>
      </div>
    </div>
  )
}

export { FilterBuilder, emptyFilter }
