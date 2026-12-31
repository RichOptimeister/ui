import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// Spec: components/Checkbox (switch). 28x16 track, 12px thumb, 0.2s ease-in-out slide.
// Track colours MEASURED on Airtable's own switches (31 Dec 2026): off #91959c, on #166ee1. GUESS: hover colours.
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-4 w-7 shrink-0 items-center rounded-full outline-none transition-colors duration-200 ease-in-out",
        "data-[state=unchecked]:bg-checkbox-outline hover:data-[state=unchecked]:bg-ink-muted data-[state=checked]:bg-focus hover:data-[state=checked]:bg-[#0d52ac]",
        "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-3 rounded-full bg-canvas shadow-sm transition-transform duration-200 ease-in-out data-[state=checked]:translate-x-[14px] data-[state=unchecked]:translate-x-0.5"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
