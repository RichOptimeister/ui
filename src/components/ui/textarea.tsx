import * as React from "react"
import { cn } from "../../lib/utils"

// Long text field. Spec: FieldRow (long text 99px min), same ring and states as Input, 8px padding. Grows with the text and has no corner grip, as natively.
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-[99px] w-full resize-none [field-sizing:content] rounded-control bg-canvas p-2 text-body text-ink shadow-field outline-none",
        "transition-shadow duration-85 ease-in placeholder:text-ink-placeholder",
        "hover:shadow-field-hover focus-visible:shadow-focus aria-[invalid=true]:shadow-focus-danger",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
