import * as React from "react"
import { cn } from "../../lib/utils"

// Stacked progress bar: 8px high, 4px radius, track #e5e9f0 (stack-header), up to 3 segments.
// done = choiceGreenBright #048a0e, progress = chart-blue #4787cd, failed = chart-pink #ec4f76.
// Optional % label on the right (13px, muted, tabular). Legend: 10px swatches + 13px muted labels.
const toneClass = {
  done: "bg-choice-green-bright",
  progress: "bg-chart-blue",
  failed: "bg-chart-pink",
} as const

type Tone = keyof typeof toneClass
type Segment = { tone: Tone; value: number; label?: string }

const toneLabel: Record<Tone, string> = { done: "Done", progress: "In progress", failed: "Failed" }

function StackedProgress({
  segments,
  max = 100,
  showLabel = false,
  label,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  segments: Segment[]
  max?: number
  /** Show a % label at the right. Defaults to the share of `done`. */
  showLabel?: boolean
  /** Override the label text. */
  label?: React.ReactNode
}) {
  const pct = (v: number) => (max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0)
  const done = segments.filter((s) => s.tone === "done").reduce((a, s) => a + s.value, 0)
  const text = label ?? `${Math.round(pct(done))}%`
  return (
    <div data-slot="stacked-progress" className={cn("flex items-center gap-2", className)} {...props}>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={done}
        aria-valuetext={segments.map((s) => `${s.label ?? toneLabel[s.tone]} ${s.value}`).join(", ")}
        className="flex h-2 min-w-0 flex-1 overflow-hidden rounded-xs bg-stack-header"
      >
        {segments.slice(0, 3).map((s, i) => (
          <div key={i} data-tone={s.tone} className={cn("h-full transition-[width] duration-200 ease-in", toneClass[s.tone])} style={{ width: `${pct(s.value)}%` }} />
        ))}
      </div>
      {showLabel && <span className="min-w-9 shrink-0 text-right text-body text-ink-muted tabular-nums">{text}</span>}
    </div>
  )
}

function ProgressLegend({
  items,
  className,
  ...props
}: React.ComponentProps<"ul"> & { items: { tone: Tone; label?: React.ReactNode; value?: React.ReactNode }[] }) {
  return (
    <ul data-slot="progress-legend" className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-body text-ink-muted", className)} {...props}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-1.5">
          {/* GUESS: 2px swatch radius */}
          <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[2px]", toneClass[it.tone])} />
          <span>{it.label ?? toneLabel[it.tone]}</span>
          {it.value != null && <span className="text-ink tabular-nums">{it.value}</span>}
        </li>
      ))}
    </ul>
  )
}

export { StackedProgress, ProgressLegend, type Segment as ProgressSegment, type Tone as ProgressTone }
