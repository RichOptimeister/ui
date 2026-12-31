"use client"

import { Select as SelectPrimitive } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { type Choice } from "./select-field"
import { choiceColorHex, choiceTextColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Large single select, for the one status that matters on a record page: a full-width 36px bar filled with the
// choice's own colour, 13px/500. MEASURED on the native record page. The list is 240px wide with 34px pill rows.
function SelectBar({
  choices, value, onValueChange, placeholder = "Select an option", disabled, className, ...props
}: {
  choices: Choice[]
  value: string | null
  onValueChange: (id: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
  "aria-label"?: string
}) {
  const current = choices.find((c) => c.id === value)
  return (
    <SelectPrimitive.Root value={value ?? ""} onValueChange={onValueChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        data-slot="select-bar"
        style={current && { backgroundColor: choiceColorHex[current.color], color: choiceTextColor(current.color) }}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-control pr-3 pl-3.5 text-body font-medium outline-none",
          "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed",
          !current && "bg-canvas font-normal text-ink-placeholder shadow-field hover:shadow-field-hover",
          className
        )}
        {...props}
      >
        <span className="truncate"><SelectPrimitive.Value placeholder={placeholder}>{current?.name}</SelectPrimitive.Value></span>
        {!disabled && <SelectPrimitive.Icon asChild><CaretDownIcon className="size-3.5 shrink-0" /></SelectPrimitive.Icon>}
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={4} collisionPadding={8}
          className="z-50 max-h-[min(320px,var(--radix-select-content-available-height))] w-60 overflow-hidden rounded-control bg-canvas text-body text-ink shadow-popover-lg animate-popup-in">
          <SelectPrimitive.Viewport className="p-1.5">
            {choices.map((c) => (
              <SelectPrimitive.Item key={c.id} value={c.id}
                className="flex min-h-[34px] cursor-pointer items-center rounded-chip px-1.5 outline-none select-none data-[highlighted]:bg-hover">
                <SelectPrimitive.ItemText asChild><ChoicePill color={c.color}>{c.name}</ChoicePill></SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export { SelectBar }
