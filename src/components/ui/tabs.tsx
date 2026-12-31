"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// Two native looks:
//  - "underline" (record page, spec components/Tabs): 13px, 12px vertical padding, ink-muted idle,
//    ink 600 with a 2px ink underline when selected, 24px between tabs. For the tabs of a list page use ListPageTabs.
//  - "dashboard" (spec components/DashboardTabs, MEASURED): 28px, text only, active 13px/600 ink,
//    inactive 13px/400 muted, no underline or fill. GUESS: 16px gap.
type Variant = "underline" | "dashboard"
const VariantContext = React.createContext<Variant>("underline")

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-4", className)} {...props} />
}

function TabsList({ className, variant = "underline", ...props }: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: Variant }) {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={cn("flex items-center", variant === "underline" ? "gap-6 border-b border-hairline" : "h-7 gap-4", className)}
        {...props}
      />
    </VariantContext.Provider>
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(VariantContext)
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex items-center whitespace-nowrap text-body text-ink-muted outline-none",
        "transition-colors duration-[85ms] ease-in hover:text-ink",
        "data-[state=active]:font-semibold data-[state=active]:text-ink",
        "focus-visible:rounded-xs focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-40",
        variant === "underline"
          ? "-mb-px py-3 data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:bottom-0 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-ink"
          : "h-7",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("outline-none", className)} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
