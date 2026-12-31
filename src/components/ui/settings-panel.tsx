"use client"

import * as React from "react"
import { Popover as PopoverPrimitive, RadioGroup as RadioPrimitive } from "radix-ui"
import { CaretRightIcon, GearSixIcon, InfoIcon, XIcon } from "@phosphor-icons/react"
import { CompactSelect } from "./compact-select"
import { FieldIcon } from "./field-icon"
import { Switch } from "./switch"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"
import type { FieldDef } from "../../lib/records"
import { cn } from "../../lib/utils"

// The settings panel at the right of Airtable's interface builder. MEASURED 31 Dec 2026: 311px, a 44px bar with "Page > Record", 24px side
// padding, sections with a 13px/600 title and a hairline between them, rows of a 103px muted label and a 160px control. Controls are flat:
// 32px, #f2f4f8, 6px radius. Segmented: 2px inside padding, the chosen part white with a small shadow and blue text.
function SettingsPanel({ path = [], title, actions, className, children, ...props }: Omit<React.ComponentProps<"aside">, "title"> & { /** Steps before the title, for example a "Page" link. */ path?: { label: string; onClick?: () => void }[]; title: string; actions?: React.ReactNode }) {
  return (
    <aside data-slot="settings-panel" className={cn("flex w-[311px] shrink-0 flex-col border-l border-hairline bg-canvas text-body text-ink", className)} {...props}>
      <header className="flex h-[45px] shrink-0 items-center gap-1 border-b border-hairline px-6">
        {path.map((p) => <React.Fragment key={p.label}><button type="button" onClick={p.onClick} className="cursor-pointer rounded-chip text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus">{p.label}</button><CaretRightIcon aria-hidden className="size-3" /></React.Fragment>)}
        <h2 className="mr-auto truncate text-body font-semibold" style={{ fontFamily: "inherit" }}>{title}</h2>{actions}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
    </aside>
  )
}

function SettingsSection({ title, description, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title?: string; description?: string }) {
  return (
    <section className={cn("flex flex-col gap-2 border-hairline pt-4 pb-[17px] [&:not(:last-child)]:border-b", className)} {...props}>
      {title && <h3 className="pb-1 text-body font-semibold" style={{ fontFamily: "inherit" }}>{title}</h3>}
      {description && <p className="-mt-1 pb-1 text-[11px] leading-[16.5px] text-ink-muted">{description}</p>}
      {children}
    </section>
  )
}

/** Label at the left, control at the right. `help` adds the small info icon. */
function SettingsRow({ label, help, children, className, ...props }: React.ComponentProps<"div"> & { label: string; help?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex min-h-8 items-center", className)} {...props}>
      <span className="flex w-[103px] shrink-0 items-center gap-1.5 text-ink-muted">{label}{help && <Help text={help} />}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
const Help = ({ text }: { text: string }) => <Tooltip><TooltipTrigger type="button" aria-label={text} className="rounded-full outline-none focus-visible:shadow-focus"><InfoIcon className="size-3.5" /></TooltipTrigger><TooltipContent>{text}</TooltipContent></Tooltip>

/** A whole row that turns something on or off. */
function SettingsSwitch({ label, help, checked, onCheckedChange, disabled }: { label: string; help?: string; checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean }) {
  const id = React.useId()
  return (
    <div className="-mx-3 flex min-h-8 items-center rounded-control px-3 text-ink-muted hover:bg-hover">
      <label htmlFor={id} className="cursor-pointer py-1.5">{label}</label>{help && <span className="ml-1.5 grid"><Help text={help} /></span>}
      <label htmlFor={id} className="flex-1 cursor-pointer self-stretch" aria-hidden /><Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </div>
  )
}

function SettingsSelect({ className, ...props }: React.ComponentProps<typeof CompactSelect>) {
  return <CompactSelect className={cn("h-8 w-full rounded-control border-0 bg-collaborator hover:bg-stack-header", className)} {...props} />
}

function SettingsInput({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("h-8 w-full rounded-control bg-collaborator px-2 text-body outline-none placeholder:text-ink-placeholder hover:bg-stack-header focus:bg-canvas focus:shadow-focus", className)} {...props} />
}

/** Two to four choices next to each other. Give an icon-only option a `label` as well: it is read out. */
function SegmentedControl<T extends string>({ value, onValueChange, options, className, "aria-label": label }: { value: T; onValueChange: (value: T) => void; options: { value: T; label: string; icon?: React.ReactNode }[]; className?: string; "aria-label": string }) {
  return (
    <RadioPrimitive.Root data-slot="segmented-control" aria-label={label} orientation="horizontal" value={value} onValueChange={(v) => onValueChange(v as T)} className={cn("grid auto-cols-fr grid-flow-col gap-1 rounded-control bg-collaborator p-0.5 text-body", className)}>
      {options.map((o) => (
        <RadioPrimitive.Item key={o.value} value={o.value} aria-label={o.label} title={o.icon ? o.label : undefined} className="flex h-7 cursor-pointer items-center justify-center rounded-control px-1 text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus data-[state=checked]:bg-canvas data-[state=checked]:text-choice-blue-dark1 data-[state=checked]:shadow-popover [&_svg]:size-4">{o.icon ?? o.label}</RadioPrimitive.Item>
      ))}
    </RadioPrimitive.Root>
  )
}

/** A control with a gear: opens a small window with more settings, below it at the right. */
function SettingsPopover({ value, title, children, "aria-label": label }: { /** Shown in the control: "11 visible". */ value: React.ReactNode; title: string; children: React.ReactNode; "aria-label"?: string }) {
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger aria-label={label ?? title} className="flex h-8 w-full cursor-pointer items-center justify-between rounded-control bg-collaborator px-2 text-left text-body outline-none hover:bg-stack-header focus-visible:shadow-focus data-[state=open]:bg-stack-header"><span className="truncate">{value}</span><GearSixIcon className="size-4 shrink-0" /></PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content align="end" sideOffset={4} collisionPadding={8} className="z-50 flex max-h-[min(460px,var(--radix-popover-content-available-height))] w-[311px] flex-col rounded-control bg-canvas text-body text-ink shadow-popover-lg outline-none animate-popup-in">
          <header className="flex h-[45px] shrink-0 items-center justify-between border-b border-hairline pr-3 pl-6 font-semibold">{title}<PopoverPrimitive.Close aria-label="Close" className="grid size-7 cursor-pointer place-content-center rounded-control outline-none hover:bg-hover focus-visible:shadow-focus"><XIcon className="size-3.5" /></PopoverPrimitive.Close></header>
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

/** List of fields with a find box, for in a SettingsPopover. GUESS: the switch that shows or hides a field. */
function FieldVisibility({ fields, hidden, onHiddenChange }: { fields: FieldDef[]; hidden: string[]; onHiddenChange: (ids: string[]) => void }) {
  const [q, setQ] = React.useState("")
  const shown = fields.filter((f) => f.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <input aria-label="Find a field" placeholder="Find a field" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 shrink-0 border-b border-hairline bg-transparent px-6 outline-none placeholder:text-ink-muted" />
      <div className="min-h-0 overflow-y-auto px-3 py-2">
        {shown.map((f) => {
          const on = !hidden.includes(f.id)
          return <label key={f.id} className="flex h-9 cursor-pointer items-center gap-2 rounded-chip px-3 hover:bg-hover"><FieldIcon type={f.type} className={on ? undefined : "text-ink-placeholder"} /><span className={cn("flex-1 truncate", !on && "text-ink-muted")}>{f.name}</span><Switch aria-label={f.name} checked={on} onCheckedChange={(v) => onHiddenChange(v ? hidden.filter((x) => x !== f.id) : [...hidden, f.id])} /></label>
        })}
        {shown.length === 0 && <p className="px-3 py-2 text-ink-muted">No fields found</p>}
      </div>
    </>
  )
}

export { SettingsPanel, SettingsSection, SettingsRow, SettingsSwitch, SettingsSelect, SettingsInput, SettingsPopover, SegmentedControl, FieldVisibility }
