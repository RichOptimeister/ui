"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import type { ChoiceColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// User-filter button of an interface list page. MEASURED: 28px white button with the field name and a 16px chevron;
// when set it reads "Client is <chip>", plus "+1" for more. Popover 232px, 8px below, find box, 32px checkbox rows.
// With a colour the options are select pills. The grey foot switches between "is" and "is not" (pass `negated`), with Clear at its right.
export type FilterOption = { value: string; label: string; color?: ChoiceColor }

/** Long lists show this many options; typing in the find box reaches the rest. */
const MAX_OPTIONS = 200

function FilterSelect({
  label, options, value, onValueChange, negated = false, onNegatedChange, searchPlaceholder = "Find an option", className,
}: {
  label: string
  options: FilterOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** "is not" instead of "is". */
  negated?: boolean
  onNegatedChange?: (negated: boolean) => void
  searchPlaceholder?: string
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const id = React.useId()
  const matches = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
  const shown = matches.slice(0, MAX_OPTIONS)
  const toggle = (v: string) => onValueChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])
  const go = (i: number) => {
    setActive(i)
    document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" })
  }
  const first = options.find((o) => o.value === value[0])
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setQuery(""); setActive(0) } }}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="filter-select"
          className={cn(
            "flex h-7 max-w-[320px] shrink-0 items-center rounded-control bg-canvas px-2 text-body text-ink shadow-field outline-none",
            "transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus-visible:shadow-focus data-[state=open]:shadow-focus",
            className
          )}
        >
          <span className="mr-2 flex min-w-0 items-center gap-1">
            {value.length === 0 ? label : (
              <>
                <span className="shrink-0">{label} {negated ? "is not" : "is"}</span>
                {first?.color
                  ? <ChoicePill color={first.color} className="h-[18px] px-2">{first.label}</ChoicePill>
                  : <span className="min-w-0 truncate rounded-chip bg-link-chip px-1.5 leading-5">{first?.label ?? value[0]}</span>}
                {value.length > 1 && <span className="shrink-0 text-ink-muted">+{value.length - 1}</span>}
              </>
            )}
          </span>
          <CaretDownIcon className="size-4 shrink-0" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          collisionPadding={8}
          className="z-50 flex max-h-[min(320px,var(--radix-popover-content-available-height))] w-[232px] flex-col overflow-hidden rounded-control bg-canvas pt-2 text-body text-ink shadow-popover-lg outline-none animate-popup-in"
        >
          <input
            role="combobox"
            aria-expanded
            aria-controls={id}
            aria-activedescendant={shown[active] ? `${id}-${active}` : undefined}
            aria-label={`${label}: ${searchPlaceholder}`}
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); go(Math.max(0, Math.min(active + 1, shown.length - 1))) }
              if (e.key === "ArrowUp") { e.preventDefault(); go(Math.max(active - 1, 0)) }
              if (e.key === "Enter" && shown[active]) { e.preventDefault(); toggle(shown[active].value) }
            }}
            className="mx-5 mb-1 h-8 shrink-0 bg-transparent outline-none placeholder:text-ink-muted"
          />
          <div id={id} role="listbox" aria-multiselectable aria-label={label} className="min-h-0 overflow-auto px-3 pb-4">
            {shown.map((o, i) => {
              const on = value.includes(o.value)
              return (
                <div
                  key={o.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={on}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => toggle(o.value)}
                  className={cn("flex h-8 cursor-pointer items-center gap-2 rounded-chip px-[9px]", i === active && "bg-hover")}
                >
                  <span aria-hidden className={cn("grid size-4 shrink-0 place-content-center rounded-chip border-2", on ? "border-focus bg-focus text-on-dark" : "border-checkbox-outline bg-canvas")}>
                    {on && <CheckIcon size={14} />}
                  </span>
                  {o.color ? <ChoicePill color={o.color}>{o.label}</ChoicePill> : <span className="min-w-0 truncate">{o.label}</span>}
                </div>
              )
            })}
          </div>
          {shown.length === 0 && <p className="px-5 pb-3 text-ink-muted">No options</p>}
          {matches.length > shown.length && <p className="px-5 pb-3 text-ink-muted">Type to find {matches.length - shown.length} more</p>}
          <div className="flex h-10 shrink-0 items-center justify-between border-t border-hairline bg-hover px-4">
            {onNegatedChange ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex cursor-pointer items-center gap-1 rounded-chip outline-none focus-visible:shadow-focus"><span className="text-ink-muted">{label}</span>{negated ? "is not" : "is"}<CaretDownIcon className="size-3.5" /></DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onSelect={() => onNegatedChange(false)}>is</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => onNegatedChange(true)}>is not</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : <span><span className="text-ink-muted">{label}</span> is</span>}
            {value.length > 0 && <button type="button" onClick={() => onValueChange([])} className="cursor-pointer rounded-chip text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus">Clear</button>}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { FilterSelect }
