import * as React from "react"
import { cn } from "../../lib/utils"

// Spec: components/SectionHeader. Hairline above, 17px/675 ink title. Sections are split by
// hairlines, not cards. GUESS: 16px gap above the title.
function SectionHeader({ className, as: Comp = "h3", ...props }: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Comp
      data-slot="section-header"
      className={cn("border-t border-hairline pt-4 text-section-title text-ink", className)}
      {...props}
    />
  )
}

export { SectionHeader }
