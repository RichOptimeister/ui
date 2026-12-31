import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// 13px/500 on a 15px line. Sits 4px above its control (see Field).
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn("text-label text-ink select-none peer-disabled:opacity-40", className)}
      {...props}
    />
  )
}

export { Label }
