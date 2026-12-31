"use client"

import * as React from "react"
import { CheckIcon } from "@phosphor-icons/react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu"
import { IconButton } from "./icon-button"

// Row height button and menu of a grid. MEASURED 31 Dec 2026: 240px menu, 34px items, a check at the right of the chosen one,
// then "Wrap headers". Row heights: 32, 56, 88 and 128px. Icons drawn here after Airtable's.
export type RowHeight = "short" | "medium" | "tall" | "extraTall"
export const rowHeightPx: Record<RowHeight, number> = { short: 32, medium: 56, tall: 88, extraTall: 128 }

const names: Record<RowHeight, string> = { short: "Short", medium: "Medium", tall: "Tall", extraTall: "Extra Tall" }

function RowHeightIcon({ height = "short", ...props }: React.ComponentProps<"svg"> & { height?: RowHeight }) {
  const shape = {
    short: <path d="M1.5 3.5h8M1.5 6.5h8M1.5 9.5h8M1.5 12.5h8" />,
    medium: <path d="M1.5 3.5h8v3h-8zM1.5 9.5h8M1.5 12.5h8" />,
    tall: <path d="M1.5 3.5h8v6h-8zM1.5 12.5h8" />,
    extraTall: <path d="M1.5 3.5h8v9h-8z" />,
  }[height]
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      {shape}<path d="M13 3.5v9M12 3.5h2M12 12.5h2" />
    </svg>
  )
}

function RowHeightMenu({
  value, onValueChange, wrapHeaders, onWrapHeadersChange,
}: { value: RowHeight; onValueChange: (value: RowHeight) => void; wrapHeaders?: boolean; onWrapHeadersChange?: (wrap: boolean) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><IconButton label="Row height" showTooltip={false} className="w-8 text-ink" icon={<RowHeightIcon height={value} />} /></DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        {(Object.keys(names) as RowHeight[]).map((h) => (
          <DropdownMenuItem key={h} onSelect={() => onValueChange(h)}>
            <RowHeightIcon height={h} />{names[h]}{h === value && <CheckIcon className="ml-auto" />}
          </DropdownMenuItem>
        ))}
        {onWrapHeadersChange && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onWrapHeadersChange(!wrapHeaders)}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2.5 3v10M13.5 3v10M5 6h4.5a2 2 0 0 1 0 4H5.5M7 8.5 5.5 10 7 11.5" /></svg>
              Wrap headers{wrapHeaders && <CheckIcon className="ml-auto" />}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { RowHeightMenu, RowHeightIcon }
