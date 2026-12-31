import * as React from "react"
import { cn } from "../../lib/utils"

// The coloured page list at the left of an Airtable interface. MEASURED by eye on a screenshot 31 Dec 2026: 240px, the interface's own
// colour, a 17px semibold name, 30px items with 13px text at 65% black, the open page on a 10% black fill with full ink.
function InterfaceNav({ title, color = "var(--color-interface-accent)", footer, className, style, children, ...props }: Omit<React.ComponentProps<"nav">, "title" | "color"> & { title: React.ReactNode; color?: string; footer?: React.ReactNode }) {
  return (
    <nav data-slot="interface-nav" className={cn("flex w-60 shrink-0 flex-col text-body text-ink", className)} style={{ backgroundColor: color, ...style }} {...props}>
      <div className="truncate px-6 pt-5 pb-5 text-[17px] leading-7 font-semibold">{title}</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4">{children}</div>
      {footer && <div className="shrink-0 bg-white/10 px-4 py-3">{footer}</div>}
    </nav>
  )
}

function InterfaceNavItem({ active, className, ...props }: React.ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      className={cn("flex h-[30px] w-full cursor-pointer items-center truncate rounded-control px-3 text-left outline-none focus-visible:shadow-focus", active ? "border border-hairline bg-hairline font-semibold" : "text-black/65 hover:bg-hover hover:text-ink", className)}
      {...props}
    />
  )
}

export { InterfaceNav, InterfaceNavItem }
