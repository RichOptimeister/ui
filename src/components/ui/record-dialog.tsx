"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "@phosphor-icons/react"
import { DialogOverlay } from "./dialog"
import { cn } from "../../lib/utils"

// Airtable's "Add record" window: the new record opens at once, big title first, then label and field side by side.
// MEASURED 31 Dec 2026: 744px wide, 732px high at most, 6px radius, 48px bar with a grey button and the X, 32px padding, a 44px box for
// the title field, a hairline, then fields 64px apart with a 186px label column. Same outline shadow as native.
// Airtable saves while you type; `footer` is for apps that need a Create button.
function RecordDialog({
  open, onOpenChange, trigger, title, actions, footer, className, children,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
  /** Read out to screen readers: "New project". */
  title: string
  /** Left of the X, for example <RecordDialogAction>Open in base</RecordDialogAction>. */
  actions?: React.ReactNode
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
          data-slot="record-dialog"
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            const input = (e.currentTarget as HTMLElement).querySelector("input")
            if (input) { e.preventDefault(); input.focus() }
          }}
          className={cn(
            "fixed inset-0 z-50 m-auto flex h-[min(732px,calc(100dvh-48px))] w-[min(744px,calc(100%-32px))] flex-col overflow-hidden rounded-control bg-canvas text-body text-ink shadow-popover-lg outline-none",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0",
            className
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <div className="z-10 flex h-12 shrink-0 items-center justify-end gap-3 px-4 shadow-field">
            {actions && <>{actions}<span aria-hidden className="h-6 w-px bg-black/5" /></>}
            <DialogPrimitive.Close aria-label="Close" className="grid size-6 cursor-pointer place-content-center rounded-chip outline-none hover:bg-hover focus-visible:shadow-focus"><XIcon className="size-3.5" /></DialogPrimitive.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-8 pt-10 pb-8">{children}</div>
          {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-hairline px-8 py-4">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function RecordDialogAction({ className, ...props }: React.ComponentProps<"button">) {
  return <button type="button" className={cn("h-[25px] cursor-pointer rounded-chip bg-hover px-[9px] text-body leading-[18px] outline-none hover:bg-black/10 focus-visible:shadow-focus", className)} {...props} />
}

/** The record's title field: small label above a 44px box, with the hairline under it. */
function RecordDialogTitleField({ label, className, ...props }: React.ComponentProps<"input"> & { label: string }) {
  const id = React.useId()
  return (
    <div className="border-b border-black/5 pb-8">
      <label htmlFor={id} className="block leading-[13px] opacity-75">{label}</label>
      <input id={id} autoComplete="off" className={cn("mt-1.5 h-11 w-full rounded-control bg-canvas px-3 text-subtitle shadow-field outline-none transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus:shadow-focus", className)} {...props} />
    </div>
  )
}

/** Fields under the title. */
function RecordDialogFields({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-8 pt-8", className)} {...props} />
}

function RecordDialogField({ label, htmlFor, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode; htmlFor?: string }) {
  return (
    <div data-slot="record-dialog-field" className={cn("flex flex-col sm:flex-row", className)} {...props}>
      <label htmlFor={htmlFor} className="w-[186px] shrink-0 pr-4 pt-[7px] leading-[18px] text-ink-secondary">{label}</label>
      <div className="flex min-h-8 min-w-0 flex-1 items-center">{children}</div>
    </div>
  )
}

export { RecordDialog, RecordDialogAction, RecordDialogTitleField, RecordDialogFields, RecordDialogField }
