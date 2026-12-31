"use client"

import * as React from "react"
import { CaretRightIcon, DotsThreeIcon, FilesIcon, PrinterIcon } from "@phosphor-icons/react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { IconButton } from "./icon-button"
import { cn } from "../../lib/utils"

// Top bar of an interface page: "Component lab > Projects" at the left, the toolbar at the right, a hairline under it.
// MEASURED 31 Dec 2026: 60px high, 24px side padding, 15px text, the page name semibold. With tabs or user filters it is 104px:
// they go in `below`, and the toolbar moves down to that row.
function PageHeader({
  parent, title, toolbar, below, className, ...props
}: Omit<React.ComponentProps<"header">, "title"> & { /** Interface name. */ parent?: React.ReactNode; title: React.ReactNode; toolbar?: React.ReactNode; below?: React.ReactNode }) {
  return (
    <header data-slot="page-header" className={cn("shrink-0 border-b border-hairline bg-canvas text-body text-ink", className)} {...props}>
      <div className="flex h-[59px] items-center pl-6 pr-4">
        {parent && <><span className="shrink-0 text-[15px] max-sm:hidden">{parent}</span><CaretRightIcon aria-hidden className="mx-1.5 size-3 shrink-0 max-sm:hidden text-ink-placeholder" /></>}
        <h1 className="mr-auto truncate text-[15px] font-semibold" style={{ fontFamily: "inherit" }}>{title}</h1>
        {!below && toolbar}
      </div>
      {below && <div className="flex h-11 items-start justify-between gap-6 *:shrink-0 max-sm:overflow-x-auto max-sm:overflow-y-hidden [scrollbar-width:none] pl-6 pr-4">{below}<div className="shrink-0">{toolbar}</div></div>}
    </header>
  )
}

/** Text tabs under the page name: 13px, the active one semibold with a 2px line on the hairline. */
function PageHeaderTabs<T extends string>({ tabs, value, onValueChange, label = "Views" }: { tabs: { id: T; label: string }[]; value: T; onValueChange: (id: T) => void; label?: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex h-full gap-6">
      {tabs.map((t, i) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onValueChange(t.id)}
          onKeyDown={(e) => {
            const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
            if (!step) return
            const next = (i + step + tabs.length) % tabs.length
            onValueChange(tabs[next].id)
            ;(e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus()
          }}
          className={cn("-mb-px flex cursor-pointer items-start whitespace-nowrap border-b-2 px-0.5 pt-[5px] outline-none focus-visible:shadow-focus", t.id === value ? "border-ink font-semibold" : "border-transparent text-ink-muted hover:text-ink")}
        >{t.label}</button>
      ))}
    </div>
  )
}

/** The "..." at the end of the toolbar. MEASURED 31 Dec 2026: "Print this page", and on record pages "Print all records". */
function PageMenu({ onPrint = () => window.print(), onPrintAll, variant = "ghost", children }: { /** secondary = with a border, as on dashboards. */ variant?: "ghost" | "secondary"; onPrint?: () => void; onPrintAll?: () => void; /** More DropdownMenuItems. */ children?: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><IconButton label="More" icon={<DotsThreeIcon weight="bold" />} variant={variant} className="text-ink data-[state=open]:bg-canvas data-[state=open]:shadow-field" /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[17.5rem]">
        {children}
        <DropdownMenuItem onSelect={() => setTimeout(onPrint, 50)}><PrinterIcon />Print this page</DropdownMenuItem>
        {onPrintAll && <DropdownMenuItem onSelect={() => setTimeout(onPrintAll, 50)}><FilesIcon />Print all records</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { PageHeader, PageHeaderTabs, PageMenu }
