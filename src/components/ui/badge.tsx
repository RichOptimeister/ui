"use client"

import * as React from "react"
import { XIcon } from "@phosphor-icons/react"
import { cva, type VariantProps } from "class-variance-authority"
import { type ChoiceColor, choiceColorHex, choiceTextColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Pill: 22px high, 0 10px padding, fully round, 13px/400. MEASURED.
const pill = "inline-flex h-[22px] max-w-full items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-body"

// ---------- StatusBadge ----------
// Spec: components/StatusBadge + README status table. Always show the word, never colour alone.
const statusBadgeVariants = cva(pill, {
  variants: {
    status: {
      draft: "bg-status-draft text-ink",
      ready: "bg-status-ready text-ink",
      released: "bg-status-released text-ink",
      acknowledged: "bg-status-acknowledged text-ink",
      partial: "bg-status-partial text-ink",
      attention: "bg-status-attention text-ink",
      shipped: "bg-status-shipped text-on-dark",
      delivered: "bg-status-delivered text-on-dark",
      deferred: "bg-status-deferred text-on-dark",
      cancelled: "bg-danger text-on-dark",
    },
  },
  defaultVariants: { status: "draft" },
})

const statusLabels = {
  draft: "Draft", ready: "Ready to release", released: "Released", acknowledged: "Acknowledged",
  partial: "Partially shipped", attention: "Needs attention", shipped: "Shipped", delivered: "Delivered",
  deferred: "Deferred", cancelled: "Cancelled",
} as const

type Status = keyof typeof statusLabels

function StatusBadge({
  status = "draft",
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof statusBadgeVariants>) {
  return (
    <span data-slot="status-badge" className={cn(statusBadgeVariants({ status }), className)} {...props}>
      {children ?? statusLabels[status as Status]}
    </span>
  )
}

// ---------- ChoicePill (single / multi select value) ----------
// Spec: components/SelectColors + Select. Any of the 40 measured colours. In a multi-select
// field the X sits INSIDE the pill: pass onRemove. MEASURED 31 Dec 2026: 10px X in a 16px box, 4px after the text,
// 75% opacity; the pill keeps its 10px side padding.
type ChoicePillProps = React.ComponentProps<"span"> & {
  color?: ChoiceColor
  onRemove?: () => void
  removeLabel?: string
}

function ChoicePill({ color = "grayLight2", onRemove, removeLabel = "Remove", className, style, children, ...props }: ChoicePillProps) {
  return (
    <span
      data-slot="choice-pill"
      className={cn(pill, className)}
      style={{ backgroundColor: choiceColorHex[color], color: choiceTextColor(color), ...style }}
      {...props}
    >
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          type="button"
          aria-label={`${removeLabel} ${typeof children === "string" ? children : ""}`.trim()}
          onClick={(e) => { e.stopPropagation(); onRemove() }} // so it doesn't also open the field around it
          className="grid size-4 place-content-center rounded-full opacity-75 outline-none hover:opacity-100 focus-visible:shadow-focus"
        >
          <XIcon size={16} />
        </button>
      )}
    </span>
  )
}

export { StatusBadge, statusBadgeVariants, statusLabels, ChoicePill }

// ---------- Badge (general use) ----------
// Same pill geometry. default = ink fill (like the toolbar count badge), secondary = grayLight2,
// destructive = danger, outline = field ring. GUESS: variants other than the pill shape.
const badgeVariants = cva(
  "inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-2.5 text-body [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-ink text-on-dark",
        secondary: "bg-choice-gray-light2 text-ink",
        destructive: "bg-danger text-on-dark",
        outline: "bg-canvas text-ink shadow-field",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
