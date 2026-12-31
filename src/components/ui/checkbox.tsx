"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon, MinusIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Spec: components/Checkbox. 16px, 3px radius, 1px #91959c outline with a soft shadow; checked = blue fill, white check.
// Hover darkens the outline or fill; focus-visible adds a white gap and 2px blue ring; disabled 40%.
// This is the FORM checkbox. For the record-page checkbox field use <CheckboxField>.
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer grid size-4 shrink-0 place-content-center rounded-chip border border-checkbox-outline bg-canvas shadow-checkbox outline-none",
        "transition-colors duration-[85ms] ease-in hover:border-ink-muted",
        "data-[state=checked]:border-focus data-[state=checked]:bg-focus data-[state=checked]:text-on-dark data-[state=checked]:shadow-none",
        "data-[state=indeterminate]:border-focus data-[state=indeterminate]:bg-focus data-[state=indeterminate]:text-on-dark data-[state=indeterminate]:shadow-none",
        "hover:data-[state=checked]:border-[#0d52ac] hover:data-[state=checked]:bg-[#0d52ac]", // GUESS: hover fill = blueDark1
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="grid place-content-center">
        {props.checked === "indeterminate" ? <MinusIcon size={10} weight="bold" /> : <CheckIcon size={10} weight="bold" />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
