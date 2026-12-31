import * as React from "react"
import { cn } from "../../lib/utils"

// Spec: components/TextField. 32px, 6px radius, 6px 8px padding, 13px, field ring at rest.
// Hover strengthens the ring, focus swaps to the blue ring in 0.085s.
// Error: set aria-invalid. Disabled: 40%.
function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-control bg-canvas px-2 py-1.5 text-body text-ink shadow-field outline-none",
        "transition-shadow duration-85 ease-in placeholder:text-ink-placeholder",
        "hover:shadow-field-hover focus-visible:shadow-focus",
        "aria-[invalid=true]:shadow-focus-danger",
        "disabled:cursor-not-allowed disabled:opacity-40",
        "file:border-0 file:bg-transparent file:text-body file:font-medium",
        className
      )}
      {...props}
    />
  )
}

export { Input }
