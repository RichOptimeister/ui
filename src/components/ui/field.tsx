import * as React from "react"
import { Label } from "./label"
import { cn } from "../../lib/utils"

// Spec: components/FieldRow + TextField. Label above, 4px gap, control, optional 11px message.
function Field({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field" className={cn("flex flex-col gap-1", className)} {...props} />
}

const FieldLabel = Label

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="field-description" className={cn("text-caption text-ink-muted", className)} {...props} />
}

function FieldError({ className, ...props }: React.ComponentProps<"p">) {
  return <p role="alert" data-slot="field-error" className={cn("text-caption text-danger", className)} {...props} />
}

// Read-only fields (formula, count, autonumber, created time): no box, plain 13px on a 22px line.
function FieldValue({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-value" className={cn("min-h-[22px] text-body leading-[22px] text-ink", className)} {...props} />
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return <fieldset data-slot="field-set" className={cn("flex flex-col gap-4", className)} {...props} />
}

function FieldLegend({ className, ...props }: React.ComponentProps<"legend">) {
  return <legend data-slot="field-legend" className={cn("mb-2 text-section-title text-ink", className)} {...props} />
}

// Form grid: row gap 16, column gap 16 (Add record form spec).
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-group" className={cn("flex flex-col gap-4", className)} {...props} />
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("flex flex-1 flex-col gap-1", className)} {...props} />
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-title" className={cn("text-label text-ink", className)} {...props} />
}

function FieldSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-separator" role="separator" className={cn("h-px w-full bg-hairline", className)} {...props} />
}

export { FieldSet, FieldLegend, FieldGroup, FieldContent, FieldTitle, FieldSeparator, Field, FieldLabel, FieldDescription, FieldError, FieldValue }
