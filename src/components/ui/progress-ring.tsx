import * as React from "react"
import { cn } from "../../lib/utils"

// Progress ring for list cells: 18px ring, chart-blue #4787cd arc on #e5e9f0 (stack-header) track,
// "X of Y" in 13px ink next to it. Strokes as MEASURED on the native percent ring: 1.5px track,
// 2px round-capped arc from 12 o'clock.
function ProgressRing({
  value,
  max,
  size = 18,
  strokeWidth = 2,
  showText = true,
  className,
  ...props
}: React.ComponentProps<"span"> & { value: number; max: number; size?: number; strokeWidth?: number; showText?: boolean }) {
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  const frac = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  return (
    <span data-slot="progress-ring" className={cn("inline-flex items-center gap-1.5 text-body text-ink tabular-nums", className)} {...props}>
      <svg
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={`${value} of ${max}`}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shrink-0 -rotate-90"
      >
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={strokeWidth * 0.75} className="stroke-stack-header" />
        {frac > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - frac)}
            className="stroke-chart-blue transition-[stroke-dashoffset] duration-200 ease-in"
          />
        )}
      </svg>
      {showText && <span>{value} of {max}</span>}
    </span>
  )
}

export { ProgressRing }
