"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"
import { Toggle as TogglePrimitive } from "radix-ui"

const toggleVariants = cva(
  // Toolbar-button look (spec ToolbarPopover): 28px, 6px radius, hover 5% fill in 0.085s. GUESS: "on" = 8% fill + ink text.
  "inline-flex items-center justify-center gap-1.5 rounded-control text-body text-ink-muted whitespace-nowrap transition-colors duration-85 ease-in outline-none hover:bg-hover hover:text-ink focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-40 aria-[invalid=true]:shadow-focus-danger data-[state=on]:bg-black/[0.08] data-[state=on]:text-ink [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "bg-canvas shadow-field hover:bg-canvas hover:shadow-field-hover data-[state=on]:bg-hover",
      },
      size: {
        default: "h-7 min-w-7 px-2",
        sm: "h-6 min-w-6 px-1.5",
        lg: "h-8 min-w-8 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
