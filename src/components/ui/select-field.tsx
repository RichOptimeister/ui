"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon, CaretRightIcon, CheckIcon, PlusIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { type ChoiceColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Airtable single and multi select FIELD. Spec: components/Select (MEASURED) + README "Pickers and dropdowns".
// Field: the standard 32px input; open adds the blue ring and a chevron at far right.
// Single dropdown: field width but at least 240px, 4px below, 3px radius, 12px padding, a 32px "Find an option" search with a
// hairline under it, an empty row that clears the field, then 38px pill rows (list max 220px). The chosen row is grey, no check.
// Multi dropdown (MEASURED 31 Dec 2026): 332px, 8px below, 6px radius, larger shadow, no hairline, 32px rows with a 16px checkbox,
// at most 7 rows before it scrolls, resizable at the corner, and no blue ring on the field. With many options a folded
// "2 selected" part sits on top; GUESS: from 6 options on (native: not with 3, yes with 7).
// In the field the X sits INSIDE each multi-select pill. Popup scales in from 0.96 over 0.24s.

export type Choice = { id: string; name: string; color: ChoiceColor }

type BaseProps = {
  choices: Choice[]
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  className?: string
  "aria-label"?: string
  id?: string
}

type SingleProps = BaseProps & { multiple?: false; value: string | null; onValueChange: (id: string | null) => void
  /** The empty first row that clears the field. Native always has it; turn it off for required fields. */
  clearable?: boolean
  /** list = the wide menu of an interface list, with a check mark and "Clear selection" (MEASURED 31 Dec 2026). Default is a record page's. */
  menu?: "default" | "list" }
type MultiProps = BaseProps & { /** plus = a grey 22px "+" instead of the chevron, as in Airtable's forms and its add record window. */ trigger?: "caret" | "plus"; multiple: true; value: string[]; onValueChange: (ids: string[]) => void }

function CheckBox({ checked }: { checked: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-4 shrink-0 place-content-center rounded-chip border-2", checked ? "border-focus bg-focus text-on-dark" : "border-checkbox-outline bg-canvas")}>
      {checked && <CheckIcon size={14} />}
    </span>
  )
}

function SelectField(props: SingleProps | MultiProps) {
  const { choices, placeholder, searchPlaceholder = "Find an option", disabled, className, id } = props
  const plus = props.multiple && props.trigger === "plus"
  const wide = props.multiple || props.menu === "list"
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const [unfolded, setUnfolded] = React.useState(false)
  const selected = props.multiple ? props.value : props.value ? [props.value] : []
  const filtered = choices.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))

  // null = the empty row.
  const rows: (Choice | null)[] = !props.multiple && props.clearable !== false && !query.trim() ? [null, ...filtered] : filtered
  const start = Math.max(0, rows.findIndex((c) => c !== null && selected.includes(c.id)))

  const toggle = (cid: string | null) => {
    if (cid === null) { if (!props.multiple) props.onValueChange(null); setOpen(false); return }
    if (props.multiple) {
      props.onValueChange(selected.includes(cid) ? selected.filter((x) => x !== cid) : [...selected, cid])
    } else {
      props.onValueChange(cid === props.value && props.clearable !== false && !wide ? null : cid)
      setOpen(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)) }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (e.key === "Enter" && rows[active] !== undefined) { e.preventDefault(); toggle(rows[active]?.id ?? null) }
  }

  const byId = (cid: string) => choices.find((c) => c.id === cid)

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpen(o); setQuery(""); setUnfolded(false); setActive(o && !wide ? start : 0) }}>
      <PopoverPrimitive.Trigger asChild disabled={disabled}>
        <div
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-label={props["aria-label"]}
          tabIndex={disabled ? -1 : 0}
          data-slot="select-field"
          onKeyDown={(e) => {
            if (e.target === e.currentTarget && ["Enter", " ", "ArrowDown"].includes(e.key)) { e.preventDefault(); e.currentTarget.click() }
          }}
          className={cn(
            "flex min-h-8 w-full cursor-pointer flex-wrap items-center gap-1 rounded-control bg-canvas py-[5px] pl-2 pr-7 text-body shadow-field outline-none relative",
            "transition-shadow duration-85 ease-in hover:shadow-field-hover focus-visible:shadow-focus",
            props.multiple ? "gap-2 py-1.5 data-[state=open]:shadow-field-hover" : wide ? "data-[state=open]:shadow-field-hover focus:shadow-field-hover" : "data-[state=open]:shadow-focus", // MEASURED 31 Dec 2026: 34px high once filled, 8px between pills
            plus && "gap-1 py-[5px] pr-2",
            disabled && "pointer-events-none opacity-40",
            className
          )}
        >
          {plus && <span aria-hidden className="grid size-[22px] shrink-0 place-content-center rounded-chip bg-hover"><PlusIcon className="size-3.5" /></span>}
          {selected.length === 0 && <span className="text-ink-placeholder">{placeholder}</span>}
          {selected.map((sid) => {
            const c = byId(sid)
            if (!c) return null
            return (
              <ChoicePill
                key={sid}
                color={c.color}
                onRemove={props.multiple ? () => toggle(sid) : undefined}
                onPointerDown={(e) => props.multiple && (e.target as HTMLElement).closest("button") && e.stopPropagation()}
              >
                {c.name}
              </ChoicePill>
            )
          })}
          {!plus && <CaretDownIcon className={cn("absolute size-3.5", props.multiple ? "right-[13px] top-[7px] text-ink" : "right-[9px] top-1/2 -translate-y-1/2 text-ink-placeholder")} />}
        </div>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={wide ? 8 : 4}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).querySelector("input")?.focus() }}
          className={cn(
            "z-50 origin-[var(--radix-popover-content-transform-origin)] bg-canvas outline-none animate-popup-in",
            wide
              ? "flex min-h-[120px] w-[332px] min-w-[240px] max-w-[var(--radix-popover-content-available-width)] max-h-[var(--radix-popover-content-available-height)] resize flex-col overflow-hidden rounded-control pb-1.5 shadow-popover-lg"
              : "w-[var(--radix-popover-trigger-width)] min-w-[240px] rounded-chip p-3 shadow-popover"
          )}
        >
          {props.multiple && choices.length > 5 && selected.length > 0 && (
            <div className="shrink-0 border-b border-black/10 px-4 py-3">
              <button
                type="button"
                aria-expanded={unfolded}
                onClick={() => setUnfolded((u) => !u)}
                className="flex h-5 w-full cursor-pointer items-center gap-[3px] rounded-chip px-[7px] text-body opacity-50 outline-none hover:opacity-75 focus-visible:shadow-focus"
              >
                <span className="grid size-4 place-content-center">{unfolded ? <CaretDownIcon className="size-3" /> : <CaretRightIcon className="size-3" />}</span>
                {selected.length} selected
              </button>
              {unfolded && (
                <div className="mt-2 max-h-[140px] overflow-y-auto">
                  {selected.map(byId).map((c) => c && (
                    <button key={c.id} type="button" role="checkbox" aria-checked onClick={() => toggle(c.id)} className="flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-chip px-[9px] outline-none hover:bg-menu-hover focus-visible:bg-menu-hover">
                      <CheckBox checked />
                      <ChoicePill color={c.color}>{c.name}</ChoicePill>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className={wide ? "mt-2 h-9 shrink-0 px-5 pb-1" : "mb-2 h-[33px] border-b border-hairline"}>
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0) }}
              onKeyDown={onKeyDown}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className={cn("h-full w-full bg-transparent text-body outline-none placeholder:text-ink-muted", !wide && "px-2")}
            />
          </div>
          <div role="listbox" aria-multiselectable={props.multiple || undefined} className={cn("overflow-y-auto", wide ? "max-h-56 min-h-0 flex-1 px-3 [[style*='_height:']_&]:max-h-none" : "max-h-[220px]")}>
            {filtered.length === 0 && <div className="px-2 py-2 text-body text-ink-muted">No options</div>}
            {rows.map((c, i) => {
              const isSel = c !== null && selected.includes(c.id)
              return (
                <div
                  key={c?.id ?? "clear"}
                  role="option"
                  aria-label={c || wide ? undefined : "No value"}
                  aria-selected={isSel}
                  data-active={i === active || undefined}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => toggle(c?.id ?? null)}
                  className={cn("flex cursor-pointer items-center gap-2 rounded-chip data-[active]:bg-menu-hover", wide ? "min-h-8 px-[9px]" : "min-h-[38px] px-2")}
                >
                  {props.multiple && <CheckBox checked={isSel} />}
                  {c && <ChoicePill color={c.color}>{c.name}</ChoicePill>}
                  {!props.multiple && wide && (c ? isSel && <CheckIcon aria-hidden className="mr-[5px] ml-auto size-4" /> : <span className="text-ink-muted opacity-75">Clear selection</span>)}
                </div>
              )
            })}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { SelectField }
