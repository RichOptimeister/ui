import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

// MEASURED on native page buttons (22 Dec 2026): 28px high, 6px radius, 0 12px padding, 13px/500 for primary AND secondary.
// Toolbar buttons (ghost: Group / Filter / Sort): 0 8px padding, 13px/400, no fill. Modal footer buttons are 32px (lg).
// Hover: a slightly lighter fill on primary, a very light grey on secondary. Focus: 1px inset + 1px outer blue. Disabled: 50%.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-control text-body outline-none select-none " +
    "transition-[box-shadow,background-color] duration-[85ms] ease-in " +
    "focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50 " +
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-action-primary px-3 font-medium text-on-dark shadow-field hover:bg-action-primary-hover",
        secondary: "bg-canvas px-3 font-medium text-ink shadow-field hover:bg-surface-subtle active:bg-menu-hover",
        ghost: "bg-transparent px-2 text-ink hover:bg-hover active:bg-black/10 data-[state=open]:bg-hover",
        danger: "bg-danger px-3 font-medium text-on-dark shadow-field hover:shadow-field-hover active:bg-[#b10f41]", // GUESS: active fill
        link: "h-auto px-0 text-focus hover:underline",
        // other common names for the same looks
        default: "bg-action-primary px-3 font-medium text-on-dark shadow-field hover:bg-action-primary-hover",
        outline: "bg-canvas px-3 font-medium text-ink shadow-field hover:bg-surface-subtle active:bg-menu-hover",
        destructive: "bg-danger px-3 font-medium text-on-dark shadow-field hover:shadow-field-hover active:bg-[#b10f41]",
      },
      size: {
        default: "h-7", // side padding comes from the variant
        lg: "h-8 px-3", // Modal "Create": 32px, 0 12px
        sm: "h-6 px-2 text-caption", // Timeline controls: 24px, 11px
        icon: "size-7 p-0",
        "icon-sm": "size-6 p-0 [&_svg]:size-3.5",
        "icon-lg": "size-8 p-0", // "More actions" is 32px
        xs: "h-6 px-1.5 text-caption", // GUESS: no Airtable original
        "icon-xs": "size-5 p-0 [&_svg]:size-3", // GUESS
      },
    },
    compoundVariants: [
      { variant: ["primary", "secondary", "ghost", "danger", "default", "outline", "destructive"], size: ["icon", "icon-sm", "icon-lg", "icon-xs"], className: "px-0" },
      { variant: "link", size: "default", className: "h-auto px-0" },
    ],
    defaultVariants: { variant: "secondary", size: "default" },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button"
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }
