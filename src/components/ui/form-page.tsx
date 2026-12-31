"use client"

import * as React from "react"
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react"
import { Button } from "./button"
import { cn } from "../../lib/utils"

// Airtable's form page. MEASURED 31 Dec 2026: at most 1200px, 64px side padding, an optional 155px cover, a 31px/675 title, 13px muted
// text, a hairline, then fields 59.5px apart with 13px/500 labels and a red star after required ones, 17px section titles, and at the
// bottom a blue "Clear form" and a dark 32px button. Use it as a real <form>: `onSubmit` gets the browser's submit event.
function FormPage({
  title, description, cover, logo, submitLabel = "Submit", submitting, footnote, className, children, ...props
}: Omit<React.ComponentProps<"form">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  cover?: React.ReactNode
  logo?: React.ReactNode
  submitLabel?: string
  submitting?: boolean
  footnote?: React.ReactNode
}) {
  return (
    <form data-slot="form-page" className={cn("mx-auto w-full max-w-[1200px] bg-canvas text-body text-ink", className)} {...props}>
      {cover && <div className="h-[155px] overflow-hidden rounded-t-control bg-stack-header [&_img]:size-full [&_img]:object-cover">{cover}</div>}
      <div className="px-6 pt-16 pb-20 sm:px-12">
        {logo && <div className="mb-4">{logo}</div>}
        <h1 className="text-record-title">{title}</h1>
        {description && <p className="text-ink-muted">{description}</p>}
        <div className="mt-8 border-t border-black/5 pt-[34px]">{children}</div>
        <div className="mt-12 flex items-center justify-between">
          {/* type="reset" also fires onReset, for fields kept in React state. */}
          <button type="reset" className="flex cursor-pointer items-center gap-3 rounded-chip px-1 text-focus outline-none hover:underline focus-visible:shadow-focus"><ArrowCounterClockwiseIcon className="size-3.5" />Clear form</button>
          <Button type="submit" variant="primary" size="lg" disabled={submitting}>{submitting ? "Sending…" : submitLabel}</Button>
        </div>
        {footnote && <div className="mt-10 text-caption text-ink-muted">{footnote}</div>}
      </div>
    </form>
  )
}

/** A titled part of the form, with a hairline above it. */
function FormPageSection({ title, description, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; description?: React.ReactNode }) {
  return (
    <section data-slot="form-page-section" className={cn("flex flex-col gap-3.5 [&:not(:first-child)]:mt-8 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-black/5 [&:not(:first-child)]:pt-[34px]", className)} {...props}>
      {title && <h2 className="text-section-title">{title}</h2>}
      {description && <p className="mb-3">{description}</p>}
      {children}
    </section>
  )
}

/** Two fields next to each other; stacked on a phone. */
function FormPageRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("grid gap-x-3 gap-y-3.5 *:min-w-0 sm:grid-cols-2", className)} {...props} />
}

function FormPageField({ label, required, help, htmlFor, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode; required?: boolean; help?: React.ReactNode; htmlFor?: string }) {
  return (
    <div data-slot="form-page-field" className={className} {...props}>
      <label htmlFor={htmlFor} className="block h-[15px] leading-[15px] font-medium">
        {label}{required && <span aria-hidden className="ml-0.5 align-[-3px] text-[20px] leading-none font-light text-choice-red-dark1">*</span>}{required && <span className="sr-only"> (required)</span>}
      </label>
      {help && <div className="mt-2.5 text-ink-muted">{help}</div>}
      <div className="mt-[8.5px]">{children}</div>
    </div>
  )
}

export { FormPage, FormPageSection, FormPageRow, FormPageField }
