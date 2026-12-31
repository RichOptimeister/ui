import * as React from "react"
import { cn } from "../../lib/utils"

// Spec: components/Feedback (Skeleton). 12px bars, 3px radius, 1.2s linear shimmer.
// GUESS: shimmer colours (#eef0f3 -> #f6f8fc).
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={cn(
        "h-3 rounded-chip bg-[linear-gradient(90deg,#eef0f3_25%,#f6f8fc_50%,#eef0f3_75%)] bg-[length:200%_100%] animate-shimmer",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
