"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"
import { CaretDownIcon, CaretUpIcon, LinkIcon, XIcon } from "@phosphor-icons/react"
import { IconButton } from "./icon-button"
import { cn } from "../../lib/utils"

// Expanded record over a list, with previous / next. MEASURED on Airtable's record sheet (31 Dec 2026): 680px, full height, no
// backdrop and the page behind it doesn't move, slides in over 0.2s and closes at once. 48px header with dark icons, content
// 72px from both sides, a title in its own white box when you can edit it, hairline, then the sections. Title 31px/675, or
// 21px with titleSize="small" (Airtable's own "Large" setting). Escape or a click outside closes it.
// Put RecordSheetSection and RecordSheetField inside: labels sit LEFT of the fields, as natively.
// For a modal side panel with a backdrop use sheet.tsx.
function RecordSheet({
  open, onOpenChange, recordId, title, titleSize = "default", onTitleChange, onCopyLink, onPrevious, onNext, actions, tabs, footer, className, children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Id of the record shown. Needed so a click on another row switches the record instead of closing the sheet. */
  recordId?: string | null
  title: React.ReactNode
  /** default = 31px, small = 21px. */
  titleSize?: "default" | "small"
  /** Makes a text title editable, in the native white box. Called when you leave it or press Enter. */
  onTitleChange?: (title: string) => void
  /** Shows the native link icon left of the close button. */
  onCopyLink?: () => void
  /** Leave out at the start or end of the list: the button is then disabled. See recordNav. */
  onPrevious?: () => void
  onNext?: () => void
  /** Buttons left of the close button. */
  actions?: React.ReactNode
  /** Tabs under the title, that jump to a section or switch the content. See RecordSheetTabs. */
  tabs?: React.ReactNode
  /** Stays at the bottom, for example an <ActivityPanel>. */
  footer?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  // Radix reports a press outside only after its click has run, so by then a clicked row has already set the new record.
  // Comparing ids from before and after the press tells "open another row" from "click away".
  const idAtPress = React.useRef(recordId)
  const content = React.useRef<HTMLDivElement>(null)
  // No Dialog.Trigger here, so Radix has nowhere to return focus to: remember the row ourselves.
  const returnTo = React.useRef<HTMLElement | null>(null)
  const closedByPress = React.useRef(false)
  const rememberFocus = () => {
    const el = document.activeElement
    if (el instanceof HTMLElement && el !== document.body && !content.current?.contains(el)) returnTo.current = el
  }
  React.useEffect(() => {
    if (!open) return
    const onPress = () => { idAtPress.current = recordId }
    document.addEventListener("pointerdown", onPress, true)
    return () => document.removeEventListener("pointerdown", onPress, true)
  }, [open, recordId])
  return (
    <SheetPrimitive.Root open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetPrimitive.Portal>
        <SheetPrimitive.Content
          data-slot="record-sheet"
          aria-describedby={undefined}
          ref={content}
          onOpenAutoFocus={(e) => {
            // Focus the panel itself: focusing the first button would show a ring that native doesn't.
            e.preventDefault(); closedByPress.current = false; rememberFocus(); content.current?.focus()
          }}
          onPointerDownOutside={(e) => {
            if (recordId !== idAtPress.current) { e.preventDefault(); rememberFocus() }
            else closedByPress.current = true
          }}
          onFocusOutside={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            if (!closedByPress.current) returnTo.current?.focus()
          }}
          className={cn(
            "fixed inset-y-0 right-0 z-40 flex w-[min(680px,100vw)] flex-col bg-canvas text-body text-ink shadow-popover-lg outline-none",
            "data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=open]:duration-200",
            className
          )}
        >
          <div className="flex h-12 shrink-0 items-center px-2">
            {(onPrevious || onNext) && (
              <>
                <IconButton className="text-ink [&_svg]:size-3" showTooltip={false} label="Previous record" icon={<CaretUpIcon />} disabled={!onPrevious} onClick={onPrevious} />
                <IconButton className="text-ink [&_svg]:size-3" showTooltip={false} label="Next record" icon={<CaretDownIcon />} disabled={!onNext} onClick={onNext} />
              </>
            )}
            <div className="ml-auto flex items-center">
              {actions}
              {onCopyLink && <IconButton className="text-ink [&_svg]:size-3.5" showTooltip={false} label="Copy link" icon={<LinkIcon />} onClick={onCopyLink} />}
              <SheetPrimitive.Close asChild><IconButton className="text-ink [&_svg]:size-3.5" showTooltip={false} label="Close" icon={<XIcon />} /></SheetPrimitive.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-[72px] pt-4 pb-12">
            <SheetPrimitive.Title className={cn("mb-4 break-words", titleSize === "small" ? "text-record-title-sm" : "text-record-title")}>
              {onTitleChange && typeof title === "string" ? <TitleBox key={recordId ?? title} title={title} onChange={onTitleChange} /> : title}
            </SheetPrimitive.Title>
            {tabs ?? <div className="h-px bg-black/5" />}
            <div className="mt-[34px] flex flex-col gap-8">{children}</div>
          </div>
          {footer}
        </SheetPrimitive.Content>
      </SheetPrimitive.Portal>
    </SheetPrimitive.Root>
  )
}

// 24px narrower than the fields below it, 6px/8px padding. Grows with the text.
function TitleBox({ title, onChange }: { title: string; onChange: (title: string) => void }) {
  return (
    <textarea
      rows={1}
      defaultValue={title}
      aria-label="Title"
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur() } }}
      onBlur={(e) => { const t = e.target.value.trim(); if (t !== title) onChange(t) }}
      className="block w-[calc(100%-24px)] resize-none field-sizing-content rounded-control bg-canvas px-2 py-1.5 shadow-field outline-none transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus:shadow-focus"
    />
  )
}

/** Tabs under the title. MEASURED 31 Dec 2026: 13px/500, 24px apart, 2px dark line on a hairline. */
function RecordSheetTabs({ tabs, value, onValueChange }: { tabs: string[]; value: string; onValueChange: (tab: string) => void }) {
  return (
    <div role="tablist" aria-label="Sections" className="flex gap-6 overflow-x-auto border-b border-black/5 pt-2 [scrollbar-width:none]">
      {tabs.map((t, i) => (
        <button
          key={t} type="button" role="tab" aria-selected={t === value} tabIndex={t === value ? 0 : -1} onClick={() => onValueChange(t)}
          onKeyDown={(e) => { const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (n) { const to = (i + n + tabs.length) % tabs.length; onValueChange(tabs[to]); (e.currentTarget.parentElement?.children[to] as HTMLElement).focus() } }}
          className={cn("h-9 shrink-0 cursor-pointer border-b-2 pb-1 font-medium outline-none focus-visible:shadow-focus", t === value ? "border-ink" : "border-transparent text-ink-muted hover:text-ink")}
        >{t}</button>
      ))}
    </div>
  )
}

/** A titled group of fields: 17px/675 heading, fields 12px apart. */
function RecordSheetSection({ title, collapsible, defaultOpen = true, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; /** A chevron before the title folds the section. */ collapsible?: boolean; defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen)
  if (collapsible && title) return (
    <section data-slot="record-sheet-section" className={cn("flex flex-col gap-3", className)} {...props}>
      <h3 className={cn("text-section-title", open && "mb-[13px]")}><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex cursor-pointer items-center gap-2 rounded-chip outline-none focus-visible:shadow-focus"><CaretDownIcon className={cn("size-3.5 transition-transform", !open && "-rotate-90")} />{title}</button></h3>
      {open && children}
    </section>
  )
  return (
    <section data-slot="record-sheet-section" className={cn("flex flex-col gap-3", className)} {...props}>
      {title && <h3 className="mb-[13px] text-section-title">{title}</h3>}
      {children}
    </section>
  )
}

/** One field: the label at the left (160px), the field at the right. Stacks on narrow screens. */
function RecordSheetField({ label, htmlFor, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode; htmlFor?: string }) {
  return (
    <div data-slot="record-sheet-field" className={cn("flex min-h-8 flex-col sm:flex-row", className)} {...props}>
      <label htmlFor={htmlFor} className="w-40 shrink-0 pt-1.5 pr-2 text-body font-medium">{label}</label>
      <div className="flex min-h-8 min-w-0 flex-1 items-center">{children}</div>
    </div>
  )
}

/** Previous / next handlers from the ids in the order the list shows them. */
function recordNav(ids: string[], openId: string | null, setOpenId: (id: string) => void): { onPrevious?: () => void; onNext?: () => void } {
  const i = openId === null ? -1 : ids.indexOf(openId)
  return {
    onPrevious: i > 0 ? () => setOpenId(ids[i - 1]) : undefined,
    onNext: i >= 0 && i < ids.length - 1 ? () => setOpenId(ids[i + 1]) : undefined,
  }
}

export { RecordSheet, RecordSheetSection, RecordSheetField, RecordSheetTabs, recordNav }
