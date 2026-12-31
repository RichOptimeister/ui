"use client"

import * as React from "react"
import { CaretLeftIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Full-width record page: back link, 31px title with actions, then sections split by hairlines and a field grid.
// Use it with page-stack.tsx to open records over a list. Sizes follow the native record detail page:
// 24px page padding, 16px gaps, 17px/675 section titles, 13px/500 field labels, 22px value lines.
function RecordPage({
  back, title, subtitle, actions, wide, className, children, ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  back?: { label: string; onClick: () => void }
  /** Text, or an <InlineTitle>. */
  title: React.ReactNode
  subtitle?: React.ReactNode
  actions?: React.ReactNode
  /** Uses the full width instead of 1200px. */
  wide?: boolean
}) {
  return (
    <div data-slot="record-page" className={cn("mx-auto flex w-full flex-col gap-4 p-6 text-body text-ink", !wide && "max-w-[1200px]", className)} {...props}>
      {back && (
        <button type="button" onClick={back.onClick} className="inline-flex min-h-7 items-center gap-1 self-start rounded-chip text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus">
          <CaretLeftIcon className="size-3.5" />{back.label}
        </button>
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-page-heading break-words">{title}</h1>
          {subtitle && <p className="mt-2 text-ink-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

function RecordPageSection({
  title, description, actions, className, children, ...props
}: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section data-slot="record-page-section" className={cn("flex flex-col gap-4 border-t border-hairline pt-4", className)} {...props}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-section-title">{title}</h2>
          {description && <p className="text-ink-muted">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}

/** Grid for RecordPageField: 2 columns on small screens, up to `columns` on wide ones. */
function RecordPageFields({ columns = 4, className, ...props }: React.ComponentProps<"dl"> & { columns?: 2 | 3 | 4 | 6 }) {
  return (
    <dl
      data-slot="record-page-fields"
      className={cn("grid grid-cols-2 gap-4", columns === 3 && "md:grid-cols-3", columns === 4 && "md:grid-cols-4", columns === 6 && "md:grid-cols-3 lg:grid-cols-6", className)}
      {...props}
    />
  )
}

/** Read-only field: label above the value, a muted dash when it's empty. */
function RecordPageField({ label, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  const empty = children === undefined || children === null || children === false || children === ""
  return (
    <div data-slot="record-page-field" className={cn("min-w-0", className)} {...props}>
      <dt className="mb-1 text-label">{label}</dt>
      <dd className="leading-[22px] break-words">{empty ? <span className="text-ink-muted">–</span> : children}</dd>
    </div>
  )
}

export { RecordPage, RecordPageSection, RecordPageFields, RecordPageField }
