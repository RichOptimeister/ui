"use client"

import * as React from "react"
import { Checkbox } from "./checkbox"
import { ExpandButton } from "./icon-button"
import { cn } from "../../lib/utils"

// List / grid row. Spec: components/ListRow + GridCell (MEASURED).
// Heights: list 32 + 1px hairline (default, native interface lists), or a grid row height: short 30, medium 38, tall 62,
// extra tall 86. One-line cells,
// 56px gutter with the row number; hover fills rgba(0,0,0,.04) and swaps the number for a checkbox and the
// ringed Expand button. Selected = 8% blue fill. Header row 28px with 11px muted labels.
const heights = { list: "h-[33px]", short: "h-[30px]", medium: "h-[38px]", tall: "h-[62px]", extraTall: "h-[86px]" } as const

function ListHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div role="row" data-slot="list-header" className={cn("flex h-7 items-center border-b border-hairline text-caption text-ink-muted", className)} {...props}>
      <div className="w-14 shrink-0" />
      {children}
    </div>
  )
}

function ListRow({
  index, selected, onSelectedChange, onExpand, rowHeight = "list", className, children, ...props
}: React.ComponentProps<"div"> & {
  index: number
  selected?: boolean
  onSelectedChange?: (v: boolean) => void
  onExpand?: () => void
  rowHeight?: keyof typeof heights
}) {
  return (
    <div
      role="row"
      aria-selected={selected}
      data-slot="list-row"
      className={cn(
        "group/row flex cursor-pointer items-center border-b border-hairline text-body transition-colors duration-[85ms] ease-in hover:bg-row-hover",
        selected && "bg-focus/[0.08] hover:bg-focus/[0.1]",
        heights[rowHeight],
        className
      )}
      onClick={onExpand}
      {...props}
    >
      <div className="flex w-14 shrink-0 items-center gap-1 pl-2" onClick={(e) => e.stopPropagation()}>
        <span className={cn("w-6 text-center text-caption text-ink-muted group-hover/row:hidden", selected && "hidden")}>{index}</span>
        <span className={cn("hidden items-center gap-1 group-hover/row:flex", selected && "flex")}>
          <Checkbox checked={!!selected} onCheckedChange={(v) => onSelectedChange?.(v === true)} aria-label={`Select row ${index}`} />
          <ExpandButton onClick={onExpand} showTooltip />
        </span>
      </div>
      {children}
    </div>
  )
}

function ListCell({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="cell" data-slot="list-cell" className={cn("min-w-0 flex-1 truncate px-2", className)} {...props} />
}

export { ListHeader, ListRow, ListCell }
