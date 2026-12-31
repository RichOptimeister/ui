import * as React from "react"
import { RadioGroup as RadioPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// Pick one from a short list of records: full-width 38px cards with a radio dot, a title and a muted hint at the right.
// Put the fields for "Create a new one" right under its card. For plain radios use radio-group.tsx.
// GUESS: no Airtable original. Field ring at rest, blue ring when picked.
function OptionCards({ className, ...props }: React.ComponentProps<typeof RadioPrimitive.Root>) {
  return <RadioPrimitive.Root data-slot="option-cards" className={cn("flex flex-col gap-2", className)} {...props} />
}

function OptionCard({ hint, className, children, ...props }: React.ComponentProps<typeof RadioPrimitive.Item> & { hint?: React.ReactNode }) {
  return (
    <RadioPrimitive.Item
      data-slot="option-card"
      className={cn(
        "group/option flex min-h-row w-full items-center gap-3 rounded-control bg-canvas px-3 py-1.5 text-left text-body text-ink shadow-field outline-none",
        "transition-shadow duration-[85ms] ease-in hover:shadow-field-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 data-[state=checked]:shadow-focus disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    >
      <span aria-hidden className="size-4 shrink-0 rounded-full border border-checkbox-outline bg-canvas shadow-checkbox group-data-[state=checked]/option:border-[5px] group-data-[state=checked]/option:border-focus" />
      <span className="flex min-w-0 flex-1 items-center gap-1.5 font-medium [&_svg]:size-4">{children}</span>
      {hint && <span className="shrink-0 text-ink-muted">{hint}</span>}
    </RadioPrimitive.Item>
  )
}

export { OptionCards, OptionCard }
