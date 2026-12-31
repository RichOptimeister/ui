"use client"

import * as React from "react"
import { ArrowLeftIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Airtable's own full-screen record page. MEASURED 31 Dec 2026: a 56px bar with "Back to ...", the 31px title in a 60px white box that stays
// put while the fields scroll, a hairline, then 17px section titles and columns split by a 1px line. Labels (13px/500) sit above the fields.
// record-page.tsx is the wider variation for custom apps.
function RecordDetail({ back, title, onTitleChange, titleLabel = "Name", actions, footer, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & {
  back?: { label: string; onClick: () => void }; title: string; /** Makes the title a text box. */ onTitleChange?: (title: string) => void; titleLabel?: string; actions?: React.ReactNode; /** Stays at the bottom, for example an <ActivityPanel>. */ footer?: React.ReactNode
}) {
  return (
    <div data-slot="record-detail" className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-canvas text-body text-ink", className)} {...props}>
      {back && (
        <div className="flex h-14 shrink-0 items-center border-b border-hairline px-8">
          <button type="button" onClick={back.onClick} className="flex cursor-pointer items-center gap-2 rounded-chip text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus"><ArrowLeftIcon className="size-4" />Back to {back.label}</button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto px-[72px] pb-12 max-md:px-4">
        <header className="sticky top-0 z-10 flex items-center gap-6 border-b border-black/5 bg-canvas pt-4 pb-6">
          {onTitleChange
            ? <input aria-label={titleLabel} value={title} onChange={(e) => onTitleChange(e.target.value)} className="h-[60px] min-w-0 flex-1 truncate rounded-control bg-canvas px-2 text-record-title shadow-field transition-shadow duration-85 ease-in outline-none [font-family:var(--font-display)] hover:shadow-field-hover focus-visible:shadow-focus max-md:text-record-title-sm" />
            : <h1 className="min-w-0 flex-1 text-record-title break-words">{title}</h1>}
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        {children}
      </div>
      {footer}
    </div>
  )
}

function RecordDetailSection({ title, description, columns = 1, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; description?: React.ReactNode; /** Give one RecordDetailColumn per column. */ columns?: 1 | 2 | 3 }) {
  return (
    <section data-slot="record-detail-section" className={cn("pt-[34px]", className)} {...props}>
      {title && <h2 className="text-section-title">{title}</h2>}
      {description && <p className="mt-4 text-body">{description}</p>}
      <div className={cn("mt-[23px] grid gap-y-4", columns === 2 && "md:grid-cols-[minmax(0,1fr)_minmax(0,2.084fr)]", columns === 3 && "md:grid-cols-3")}>{children}</div>
    </section>
  )
}

function RecordDetailColumn({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex min-w-0 flex-col gap-3 border-hairline md:px-3 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l", className)} {...props} />
}

/** Label above the field. Put an editor in it, or a <CellValue empty="–"> for a read-only value. */
function RecordDetailField({ label, readOnly, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode; readOnly?: boolean }) {
  return (
    <div role="group" data-slot="record-detail-field" className={cn("min-w-0", readOnly && "pb-1", className)} {...props}>
      <div className={cn("text-label leading-[18px]", readOnly ? "mb-[7px]" : "mb-[7.5px]")}>{label}</div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export { RecordDetail, RecordDetailSection, RecordDetailColumn, RecordDetailField }
