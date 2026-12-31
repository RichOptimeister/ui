"use client"

import * as React from "react"
import { XIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Spec: components/LinkChip + LinkField (pill form). Linked-record tag: 3px radius, 0 6px padding,
// 13px ink on link-chip-bg, 22px high. Not a button, not a status.
// variant "field" uses the #e8ecf8 fill seen in grids and create forms; pass onRemove for the inner X.
type LinkChipProps = React.ComponentProps<"span"> & {
  variant?: "default" | "field"
  onRemove?: () => void
  /** Makes the chip clickable, to open the record. */
  onOpen?: () => void
}

function LinkChip({ variant = "default", onRemove, onOpen, className, children, ...props }: LinkChipProps) {
  return (
    <span
      data-slot="link-chip"
      className={cn(
        "inline-flex h-[22px] max-w-full items-center gap-1 whitespace-nowrap rounded-chip px-1.5 text-body text-ink",
        variant === "field" ? "bg-link-chip-grid" : "bg-link-chip hover:bg-[color-mix(in_srgb,var(--color-focus)_6%,var(--color-link-chip))]",
        onOpen && "transition-[box-shadow,background-color] duration-[85ms] ease-in has-[[data-open]:focus-visible]:shadow-focus",
        className
      )}
      {...props}
    >
      {onOpen
        ? <button type="button" data-open onClick={(e) => { e.stopPropagation(); onOpen() }} className="cursor-pointer truncate outline-none">{children}</button>
        : <span className="truncate">{children}</span>}
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${typeof children === "string" ? children : "record"}`}
          onClick={onRemove}
          className="grid size-4 place-content-center rounded-xs text-ink-placeholder outline-none hover:text-ink focus-visible:shadow-focus"
        >
          <XIcon size={16} />
        </button>
      )}
    </span>
  )
}

export { LinkChip }
