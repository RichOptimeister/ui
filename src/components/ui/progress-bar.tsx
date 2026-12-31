import * as React from "react"
import { choiceColorHex, type ChoiceColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Airtable's "Display as progress bar" for percent fields. MEASURED: 12px high, fully round, 5% black track,
// greenBright fill, no text. Pass `segments` for any number of coloured parts, each in a choice colour.
// For the fixed done / in progress / failed bar use stacked-progress.tsx.
export type ProgressBarSegment = { label: string; value: number; color: ChoiceColor }

function ProgressBar({
  value = 0, segments, max, label, className, ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** 0 to 1. Not used with `segments`. */
  value?: number
  segments?: ProgressBarSegment[]
  /** What the segments add up to. Defaults to their sum, which fills the bar. */
  max?: number
  /** Text for screen readers and the browser tooltip. Defaults to the % or the segment counts. */
  label?: string
}) {
  const total = segments ? (max ?? segments.reduce((n, s) => n + s.value, 0)) : 1
  const parts = segments ?? [{ label: "", value: Math.max(0, Math.min(1, value || 0)), color: "greenBright" as const }]
  const text = label ?? (segments ? segments.map((s) => `${s.label} ${s.value}`).join(", ") : `${Math.round(parts[0].value * 100)}%`)
  return (
    <div role="img" aria-label={text} title={text} data-slot="progress-bar" className={cn("flex h-3 w-full min-w-9 overflow-hidden rounded-full bg-black/5", className)} {...props}>
      {total > 0 && parts.map((p, i) => p.value > 0 && (
        <span key={i} className="h-full" style={{ width: `${Math.min(1, p.value / total) * 100}%`, background: choiceColorHex[p.color] }} />
      ))}
    </div>
  )
}

/** What the segment colours mean: 10px swatches in bar order. */
function ProgressBarLegend({ title, items, className, ...props }: Omit<React.ComponentProps<"div">, "title"> & { title?: string; items: { label: string; color: ChoiceColor }[] }) {
  return (
    <div role="group" aria-label={title ?? "Legend"} data-slot="progress-bar-legend" className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-body text-ink-muted", className)} {...props}>
      {title && <span className="font-semibold text-ink">{title}</span>}
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ background: choiceColorHex[it.color] }} />{it.label}
        </span>
      ))}
    </div>
  )
}

export { ProgressBar, ProgressBarLegend }
