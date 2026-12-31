"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "@phosphor-icons/react"
import { DialogOverlay } from "./dialog"
import { cn } from "../../lib/utils"

// Airtable's own form popup, for create flows and multi-step tasks. MEASURED: 816 x 720px (smaller pages shrink it),
// 28px from the top, 6px radius, 48px top bar with only the close button, 48px side padding, 31px/675 title,
// muted description, 80px footer. The bars stay put and the body scrolls, so every step keeps the same size.
// For a short confirmation use dialog.tsx or alert-dialog.tsx.
function FormDialog({
  open, onOpenChange, trigger, title, description, footer, className, children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons, right-aligned. Put `mr-auto` on an item to push it left. */
  footer?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogOverlay />
        <DialogPrimitive.Content
          data-slot="form-dialog"
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-0 top-7 z-50 mx-auto flex h-[min(720px,calc(100dvh-56px))] w-[min(816px,calc(100%-48px))] flex-col overflow-hidden rounded-control bg-canvas text-body text-ink shadow-popover-lg outline-none",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
            className
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-end border-b border-hairline px-2.5">
            <DialogPrimitive.Close aria-label="Close" className="grid size-7 place-content-center rounded-control outline-none hover:bg-hover focus-visible:shadow-focus">
              <XIcon className="size-4" />
            </DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-12 py-8">
            <DialogPrimitive.Title className="text-record-title">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="mt-1 text-ink-muted">{description}</DialogPrimitive.Description>}
            <div className="my-6 h-px bg-hairline" />
            {children}
          </div>
          {footer && <div className="flex h-20 shrink-0 items-center justify-end gap-2 border-t border-hairline px-12">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { FormDialog }
