"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { PlusIcon, XIcon } from "@phosphor-icons/react"
import { LinkChip } from "./link-chip"
import { Button } from "./button"
import { cn } from "../../lib/utils"

// Linked-record editor + picker. Specs: components/LinkField, components/LinkPicker (MEASURED).
// Pill form (forms, grids): 32px field with #e8ecf8 chips (X inside) and a grey 22px rounded "+" button.
// Card form (detail panels): 36px ringed cards with 15px/500 names (MEASURED 31 Dec 2026), X on hover (0.1s fade), then a secondary "+ Add record".
// Picker (MEASURED 31 Dec 2026): 442px, 8px below the field and 2px to its left, 6px radius, large shadow. "Search" without an
// icon or line, a 32x28 bordered "+" at its right (50% until you type), 32px rows inset 12px, the first one grey. Records that
// are already linked are left out. GUESS: list max 7 rows.

export type LinkedRecord = { id: string; name: string; description?: string }

type LinkFieldProps = {
  records: LinkedRecord[]
  value: string[]
  onValueChange: (ids: string[]) => void
  onCreate?: (name: string) => void
  /** Card form: a click on a card opens that record. */
  onOpen?: (id: string) => void
  variant?: "pill" | "card"
  searchPlaceholder?: string
  className?: string
}

function LinkPickerContent({ records, value, onToggle, onCreate, searchPlaceholder }: {
  records: LinkedRecord[]; value: string[]; onToggle: (id: string) => void; onCreate?: (name: string) => void; searchPlaceholder: string
}) {
  const [q, setQ] = React.useState("")
  const [active, setActive] = React.useState(0)
  const list = records.filter((r) => !value.includes(r.id) && r.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align="start"
        alignOffset={-2}
        sideOffset={8}
        className="z-50 flex w-[442px] max-w-[calc(100vw-16px)] resize flex-col overflow-hidden rounded-control bg-canvas pt-2 pb-1.5 shadow-popover-lg outline-none animate-popup-in"
      >
        <div className="flex h-9 shrink-0 items-start gap-2 px-5 pb-1">
          <input
            autoFocus
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, list.length - 1)) }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              if (e.key === "Enter" && list[active]) { e.preventDefault(); onToggle(list[active].id) }
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-8 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-ink-muted"
          />
          {onCreate && (
            <button
              type="button"
              aria-label="Create new record"
              disabled={!q.trim()}
              onClick={() => onCreate(q.trim())}
              className="mt-0.5 grid h-7 w-8 cursor-pointer place-content-center rounded-control bg-canvas text-ink shadow-field outline-none hover:shadow-field-hover focus-visible:shadow-focus disabled:cursor-default disabled:opacity-50"
            >
              <PlusIcon className="size-4" />
            </button>
          )}
        </div>
        <div role="listbox" className="max-h-56 min-h-0 flex-1 overflow-y-auto px-3 in-[[style*='_height:']]:max-h-none">
          {list.length === 0 && <div className="px-[9px] py-1.5 text-body text-ink-muted">No records match.</div>}
          {list.map((r, i) => (
            <div
              key={r.id}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => onToggle(r.id)}
              className="flex min-h-8 cursor-pointer items-center gap-2 rounded-chip px-[9px] text-body leading-[18px] aria-selected:bg-menu-hover"
            >
              <span className="flex-1 truncate">{r.name}</span>
              {r.description && <span className="truncate text-caption text-ink-muted">{r.description}</span>}
            </div>
          ))}
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
}

function LinkField({ records, value, onValueChange, onCreate, onOpen, variant = "pill", searchPlaceholder = "Search", className }: LinkFieldProps) {
  const toggle = (id: string) => onValueChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id])
  const linked = value.map((id) => records.find((r) => r.id === id)).filter(Boolean) as LinkedRecord[]
  const picker = <LinkPickerContent records={records} value={value} onToggle={toggle} onCreate={onCreate} searchPlaceholder={searchPlaceholder} />

  if (variant === "card") {
    return (
      <div data-slot="link-field" className={cn("flex flex-col gap-2", className)}>
        {linked.map((r) => (
          <div key={r.id} className="group/link flex h-9 items-center rounded-control bg-canvas px-2 text-element-title shadow-field">
            {onOpen ? <button type="button" onClick={() => onOpen(r.id)} className="min-w-0 flex-1 cursor-pointer truncate rounded-xs text-left outline-none focus-visible:shadow-focus">{r.name}</button> : <span className="flex-1 truncate">{r.name}</span>}
            <button
              type="button"
              aria-label={`Unlink ${r.name}`}
              onClick={() => toggle(r.id)}
              className="grid size-5 place-content-center rounded-xs text-ink-muted opacity-0 outline-none transition-opacity duration-100 ease-out hover:text-ink focus-visible:opacity-100 focus-visible:shadow-focus group-hover/link:opacity-100"
            >
              <XIcon className="size-3.5" />
            </button>
          </div>
        ))}
        <PopoverPrimitive.Root>
          <PopoverPrimitive.Trigger asChild>
            <Button className="self-start"><PlusIcon />Add record</Button>
          </PopoverPrimitive.Trigger>
          {picker}
        </PopoverPrimitive.Root>
      </div>
    )
  }

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Anchor asChild>
      <div
        data-slot="link-field"
        className={cn("flex min-h-8 w-full flex-wrap items-center gap-1 rounded-control bg-canvas px-2 py-[5px] shadow-field transition-shadow duration-[85ms] ease-in hover:shadow-field-hover", className)}
      >
        {linked.map((r) => (
          <LinkChip key={r.id} variant="field" onRemove={() => toggle(r.id)}>{r.name}</LinkChip>
        ))}
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            aria-label="Add linked record"
            className="grid size-[22px] place-content-center rounded-chip bg-black/5 text-ink outline-none hover:bg-menu-pressed data-[state=open]:bg-menu-pressed focus-visible:shadow-focus"
          >
            <PlusIcon className="size-4" />
          </button>
        </PopoverPrimitive.Trigger>
      </div>
      </PopoverPrimitive.Anchor>
      {picker}
    </PopoverPrimitive.Root>
  )
}

export { LinkField }
