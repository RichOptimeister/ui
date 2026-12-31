import * as React from "react"
import { cn } from "../../lib/utils"

// Due date in a list cell or field: "14/12/2026", or red "14/12/2026 · 3 days overdue" once the day has passed.
const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000

function DueDate({
  date, done = false, today, locale = "en-GB", className, ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  date?: Date | null
  /** Finished work is never overdue. */
  done?: boolean
  /** Defaults to now. */
  today?: Date
  locale?: string
}) {
  if (!date) return <span data-slot="due-date" className={cn("text-ink-muted", className)} {...props}>–</span>
  const late = done ? 0 : Math.max(0, day(today ?? new Date()) - day(date))
  const text = date.toLocaleDateString(locale)
  return (
    <span data-slot="due-date" data-overdue={late > 0 || undefined} className={cn("tabular-nums", late > 0 && "text-choice-red-dark1", className)} {...props}>
      {late > 0 ? <><span className="font-medium">{text}</span> · {late} {late === 1 ? "day" : "days"} overdue</> : text}
    </span>
  )
}

export { DueDate }
