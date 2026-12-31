"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { CaretDownIcon, PlusIcon, XIcon } from "@phosphor-icons/react"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import type { Person } from "../../lib/records"
import { cn } from "../../lib/utils"

// Airtable's User (collaborator) field and its people picker. MEASURED 31 Dec 2026.
// Chip: 22px, fully round, #f2f4f8 with a 5% outline, a 20px photo with a 1px white ring, 13px name.
// One person: the 32px field with a chevron; its list is as wide as the field and starts with an empty row that clears it.
// Several: chips after a grey 22px "+"; the list is 274px. Both: 12px padding, 3px radius, small shadow, a 32px find box with a
// hairline, 52px rows (36px photo, name, 11px email), then an optional "Invite a new user".

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("")

function PersonChip({ person, onRemove, className, ...props }: Omit<React.ComponentProps<"span">, "children"> & { person: Person; onRemove?: () => void }) {
  return (
    <span data-slot="person-chip" className={cn("inline-flex h-[22px] max-w-full items-center rounded-full border border-black/5 bg-collaborator pr-2 text-body text-ink", className)} {...props}>
      <Avatar className="border border-canvas">
        {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
        <AvatarFallback>{initials(person.name)}</AvatarFallback>
      </Avatar>
      <span className="truncate pl-1">{person.name}</span>
      {onRemove && (
        <button type="button" aria-label={`Remove ${person.name}`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onRemove() }} className="ml-1 grid size-4 shrink-0 cursor-pointer place-content-center rounded-full opacity-75 outline-none hover:opacity-100 focus-visible:shadow-focus"><XIcon className="size-3" /></button>
      )}
    </span>
  )
}

type Common = { people: Person[]; onInvite?: () => void; disabled?: boolean; className?: string; id?: string; "aria-label"?: string }
type PeopleFieldProps = Common & (
  | { multiple?: false; value: string | null; onValueChange: (id: string | null) => void }
  | { multiple: true; value: string[]; onValueChange: (ids: string[]) => void }
)

function PeopleField(props: PeopleFieldProps) {
  const { people, onInvite, disabled, className, id } = props
  const label = props["aria-label"]
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const ids = props.multiple ? props.value : props.value ? [props.value] : []
  const chosen = ids.flatMap((x) => people.find((p) => p.id === x) ?? [])
  const q = query.trim().toLowerCase()
  const matches = people.filter((p) => !(props.multiple && ids.includes(p.id)) && `${p.name} ${p.email ?? ""}`.toLowerCase().includes(q))
  // null = the empty row that clears a single field.
  const rows: (Person | null)[] = !props.multiple && !q ? [null, ...matches] : matches
  const pick = (p: Person | null) => {
    if (props.multiple) { if (p) props.onValueChange([...ids, p.id]) } else props.onValueChange(p?.id ?? null)
    setOpen(false)
  }
  const field = "flex min-h-8 w-full items-center rounded-control bg-canvas px-2 text-body text-ink shadow-field outline-none transition-shadow duration-85 ease-in hover:shadow-field-hover focus-visible:shadow-focus"
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpen(o); setQuery(""); setActive(0) }}>
      {props.multiple ? (
        <div data-slot="people-field" role="group" aria-label={label} className={cn(field, "flex-wrap gap-1 py-[5px]", disabled && "pointer-events-none opacity-40", className)}>
          <PopoverPrimitive.Trigger id={id} disabled={disabled} aria-label="Add a person" className="grid size-[22px] shrink-0 cursor-pointer place-content-center rounded-chip bg-hover outline-none hover:bg-black/10 focus-visible:shadow-focus"><PlusIcon className="size-3.5" /></PopoverPrimitive.Trigger>
          {chosen.map((p) => <PersonChip key={p.id} person={p} onRemove={disabled ? undefined : () => props.onValueChange(ids.filter((x) => x !== p.id))} />)}
        </div>
      ) : (
        <PopoverPrimitive.Trigger id={id} disabled={disabled} aria-label={label} data-slot="people-field" className={cn(field, "cursor-pointer justify-between disabled:pointer-events-none disabled:opacity-40 data-[state=open]:shadow-focus", className)}>
          <span className="flex min-w-0">{chosen[0] && <PersonChip person={chosen[0]} />}</span>
          <CaretDownIcon className="mr-px size-3.5 shrink-0 text-ink-placeholder" />
        </PopoverPrimitive.Trigger>
      )}
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn("z-50 flex max-h-[var(--radix-popover-content-available-height)] flex-col rounded-chip bg-canvas p-3 text-body leading-[18px] text-ink shadow-popover outline-none animate-popup-in", props.multiple ? "w-[274px]" : "w-[var(--radix-popover-trigger-width)] min-w-[240px]")}
        >
          <input
            value={query}
            aria-label="Find a user by name or email"
            placeholder="Find a user by name or email"
            onChange={(e) => { setQuery(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, rows.length - 1)) }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              if (e.key === "Enter" && rows[active] !== undefined) { e.preventDefault(); pick(rows[active]) }
            }}
            className="mb-2 h-8 shrink-0 border-b border-hairline bg-transparent px-2 outline-none placeholder:text-ink-muted"
          />
          <div role="listbox" aria-label={label ?? "People"} className="max-h-[260px] min-h-0 overflow-y-auto">
            {rows.map((p, i) => (
              <div
                key={p?.id ?? "none"}
                role="option"
                aria-label={p ? undefined : "No one"}
                aria-selected={!!p && ids.includes(p.id)}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(p)}
                className={cn("flex cursor-pointer items-center gap-2 rounded-chip px-[9px]", p ? "h-[52px]" : "h-[38px]", i === active && "bg-hover")}
              >
                {p && (
                  <>
                    <Avatar className="size-9 text-[13px]">
                      {p.avatarUrl && <AvatarImage src={p.avatarUrl} alt="" />}
                      <AvatarFallback>{initials(p.name)}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate">{p.name}</span>
                      {p.email && <span className="block truncate text-caption opacity-75">{p.email}</span>}
                    </span>
                  </>
                )}
              </div>
            ))}
            {rows.length === 0 && <div className="p-2 text-ink-muted">No people found</div>}
          </div>
          {onInvite && <button type="button" onClick={() => { setOpen(false); onInvite() }} className="flex h-[38px] shrink-0 cursor-pointer items-center rounded-chip px-[9px] outline-none hover:bg-hover focus-visible:bg-hover">Invite a new user</button>}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export { PeopleField, PersonChip }
