"use client"

import * as React from "react"
import { CaretLeftIcon, CaretRightIcon, ImageSquareIcon } from "@phosphor-icons/react"
import { type ChoiceColor, choiceColorHex, choiceTextColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// The cards and bars of Airtable's page views. MEASURED on live pages 31 Dec 2026 unless marked GUESS.
// For a whole page with data, dragging and totals use kanban.tsx, gallery.tsx, calendar-view.tsx and timeline.tsx, built from these.

// ---------- Kanban ----------
// Column: 290px, white, hairline at the right. Header 60px: a 22px pill with 15px text in the group colour, then the count.
// "Uncategorized" has no colour: a white outlined pill, semibold. Cards sit 18px from the sides, 12px apart.
function KanbanStack({
  title, count, color, className, children, ...props
}: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode; count?: number; /** Leave out for "Uncategorized". */ color?: ChoiceColor }) {
  return (
    <section data-slot="kanban-stack" className={cn("flex w-[290px] shrink-0 flex-col border-r border-hairline bg-canvas text-body text-ink", className)} {...props}>
      <header className="flex h-[60px] shrink-0 items-center gap-2.5 border-b border-black/5 px-4">
        <span
          className={cn("inline-flex h-[22px] min-w-0 items-center rounded-pill-sm px-2.5 text-[15px] leading-[21px]", !color && "border border-ink-placeholder font-semibold")}
          style={color && { backgroundColor: choiceColorHex[color], color: choiceTextColor(color) }}
        ><span className="truncate">{title}</span></span>
        {count !== undefined && <span className="text-ink-muted">{count}</span>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-[18px] pt-[18px] pb-3">{children}</div>
    </section>
  )
}

// Card: 254px, 6px radius, 8px inset, 16px/500 title, optional 180px cover. Hover deepens the shadow over 0.085s.
function KanbanCard({ title, cover, className, children, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode; cover?: React.ReactNode }) {
  return (
    <div
      data-slot="kanban-card"
      tabIndex={0}
      className={cn("mb-3 w-full cursor-pointer rounded-control bg-canvas p-2 text-body text-ink shadow-popover outline-none transition-shadow duration-[85ms] ease-in hover:shadow-card-hover focus-visible:shadow-focus", className)}
      {...props}
    >
      {cover && <div className="mb-1.5 h-[180px] overflow-hidden rounded-control border border-hairline bg-collaborator [&_img]:size-full [&_img]:object-cover">{cover}</div>}
      <div className="truncate pt-0.5 text-card-title first:-mt-1">{title}</div>
      {children}
    </div>
  )
}

// One field on a card: an 11px label at 75% over a 22px value. Fields are 48px apart, 56px in a gallery (add className="mb-4").
function CardField({ label, className, children, ...props }: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div data-slot="card-field" className={cn("mt-2 first:mt-0", className)} {...props}>
      <div className="truncate text-caption opacity-75">{label}</div>
      <div className="flex h-[22px] items-center *:min-w-0">{children}</div>
    </div>
  )
}

// ---------- Gallery ----------
// Card: fills its column (4 across on a wide page), 6px radius, a 145px cover, 16px padding, 17px/675 title.
// Several covers get dots, and round arrows on hover. No cover: a big grey picture icon.
function GalleryCard({
  title, cover, className, children, ...props
}: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode; /** One picture, or several to page through. */ cover?: React.ReactNode | React.ReactNode[] }) {
  const covers = React.Children.toArray(cover as React.ReactNode)
  const [shown, setShown] = React.useState(0)
  const at = Math.min(shown, Math.max(0, covers.length - 1))
  const step = (e: React.MouseEvent, n: number) => { e.stopPropagation(); setShown((at + n + covers.length) % covers.length) }
  const arrow = "absolute top-1/2 grid size-6 -translate-y-1/2 cursor-pointer place-content-center rounded-full bg-white/50 opacity-0 outline-none transition-opacity duration-[85ms] hover:bg-white/80 focus-visible:opacity-100 focus-visible:shadow-focus group-hover:opacity-100"
  return (
    <div
      data-slot="gallery-card"
      tabIndex={0}
      className={cn("w-full cursor-pointer overflow-hidden rounded-control bg-canvas text-body text-ink shadow-popover outline-none transition-shadow duration-[85ms] ease-in hover:shadow-card-hover focus-visible:shadow-focus", className)}
      {...props}
    >
      {cover !== undefined && (
        <div className={cn("group relative h-[145px] overflow-hidden [&_img]:size-full [&_img]:object-cover", covers.length ? "border-b border-hairline bg-collaborator" : "grid place-content-center")}>
          {covers.length ? covers[at] : <ImageSquareIcon aria-hidden className="size-[94px] text-black/[.07]" />}
          {covers.length > 1 && (
            <>
              <button type="button" aria-label="Previous picture" className={cn(arrow, "left-2")} onClick={(e) => step(e, -1)}><CaretLeftIcon className="size-4" /></button>
              <button type="button" aria-label="Next picture" className={cn(arrow, "right-2")} onClick={(e) => step(e, 1)}><CaretRightIcon className="size-4" /></button>
              <span aria-hidden className="absolute inset-x-0 bottom-2 flex justify-center gap-2">
                {covers.map((_, i) => <span key={i} className={cn("h-1.5 rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]", i === at ? "w-3.5" : "w-1.5")} />)}
              </span>
            </>
          )}
        </div>
      )}
      <div className="px-4 pt-3 pb-6">
        <h3 className="mb-[36px] truncate text-section-title">{title}</h3>
        {children}
      </div>
    </div>
  )
}

// ---------- Calendar ----------
// Event: 22px bar, 3px radius, 4px padding, soft ring, the choice's own colours. A bar that goes on in the next or previous week
// shows a small faint arrow at that end.
function CalendarEvent({
  color = "blueLight2", continuesBefore, continuesAfter, className, style, children, ...props
}: React.ComponentProps<"button"> & { color?: ChoiceColor; continuesBefore?: boolean; continuesAfter?: boolean }) {
  return (
    <button
      type="button"
      data-slot="calendar-event"
      className={cn("flex h-[22px] w-full min-w-0 cursor-pointer items-center rounded-chip px-1 text-left text-body leading-[18px] shadow-field outline-none hover:shadow-field-hover focus-visible:shadow-focus", className)}
      style={{ backgroundColor: choiceColorHex[color], color: choiceTextColor(color), ...style }}
      {...props}
    >
      {continuesBefore && <CaretLeftIcon aria-hidden className="mr-0.5 size-3 shrink-0 opacity-25" />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {continuesAfter && <CaretRightIcon aria-hidden className="size-3 shrink-0 opacity-25" />}
    </button>
  )
}

// Day cell: the number at the top right, weekend tinted, today in a blue 24px badge, other months at 50%.
function CalendarDay({
  day, today, weekend, outside, className, children, ...props
}: React.ComponentProps<"div"> & { day: number; today?: boolean; weekend?: boolean; outside?: boolean }) {
  return (
    <div data-slot="calendar-day" className={cn("flex min-h-[120px] min-w-0 flex-col gap-1 border-r border-b border-black/5 text-body text-ink", weekend ? "bg-surface-subtle" : "bg-canvas", className)} {...props}>
      <div className="flex justify-end pt-1.5 pr-2">
        <span aria-current={today ? "date" : undefined} className={cn("grid h-[22px] min-w-6 place-content-center rounded-control", today && "bg-focus text-on-dark", outside && "opacity-50")}>{day}</span>
      </div>
      {children}
    </div>
  )
}

// ---------- Timeline ----------
// Bar: 56px on a timeline, 32px on a Gantt, 6px radius, a half-pixel edge, text 4px from the top.
function TimelineBar({ color = "blueLight2", size = "sm", className, style, ...props }: React.ComponentProps<"button"> & { color?: ChoiceColor; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      data-slot="timeline-bar"
      className={cn("flex cursor-pointer items-start rounded-control border-[0.5px] border-hairline border-b-black/20 px-2 pt-[5px] text-left text-body leading-[18px] outline-none hover:brightness-[.98] focus-visible:shadow-focus", size === "md" ? "h-14" : "h-8", className)}
      style={{ backgroundColor: choiceColorHex[color], color: choiceTextColor(color), ...style }}
      {...props}
    />
  )
}

export { KanbanStack, KanbanCard, CardField, GalleryCard, CalendarEvent, CalendarDay, TimelineBar }
