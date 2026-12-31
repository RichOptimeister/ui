"use client"

import * as React from "react"
import { CaretRightIcon } from "@phosphor-icons/react"
import { Checkbox } from "./checkbox"
import { cn } from "../../lib/utils"

// Tree list rows: ListRow geometry (38px, hairline between rows, rgba(0,0,0,.04) hover, 8% blue when selected)
// with nesting. Checkbox always visible in the gutter, then a 20px chevron (rotates 90deg when open),
// then the first cell indented 20px per level (GUESS: indent step). Rows without children get a
// chevron-sized spacer so labels line up. Use ListHeader / ListCell from list-row.tsx for the other columns.
const INDENT = 20

function TreeList({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="treegrid" data-slot="tree-list" className={cn("flex flex-col", className)} {...props} />
}

function TreeListRow({
  level = 0,
  expandable = false,
  expanded = false,
  onExpandedChange,
  checked = false,
  onCheckedChange,
  label,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** 0 = top row, 1 and 2 = nested levels. */
  level?: number
  expandable?: boolean
  expanded?: boolean
  onExpandedChange?: (open: boolean) => void
  checked?: boolean | "indeterminate"
  onCheckedChange?: (checked: boolean) => void
  /** Content of the first (indented) column. */
  label: React.ReactNode
  /** Remaining columns: ListCell elements. */
  children?: React.ReactNode
}) {
  return (
    <div
      role="row"
      aria-level={level + 1}
      aria-expanded={expandable ? expanded : undefined}
      aria-selected={checked === true}
      data-slot="tree-list-row"
      className={cn(
        "group/row flex h-row items-center border-b border-hairline text-body transition-colors duration-[85ms] ease-in hover:bg-row-hover",
        checked === true && "bg-focus/[0.08] hover:bg-focus/[0.1]",
        className
      )}
      {...props}
    >
      <div className="flex w-10 shrink-0 items-center justify-center">
        <Checkbox checked={checked} onCheckedChange={(v) => onCheckedChange?.(v === true)} aria-label="Select row" />
      </div>
      <div role="gridcell" className="flex min-w-0 flex-1 items-center gap-1 pr-2" style={{ paddingLeft: level * INDENT }}>
        {expandable ? (
          <button
            type="button"
            aria-label={expanded ? "Collapse" : "Expand"}
            onClick={() => onExpandedChange?.(!expanded)}
            className="grid size-5 shrink-0 place-content-center rounded-xs text-ink-muted outline-none hover:bg-hover hover:text-ink focus-visible:shadow-focus"
          >
            <CaretRightIcon size={12} weight="bold" className={cn("transition-transform duration-[85ms] ease-in", expanded && "rotate-90")} />
          </button>
        ) : (
          <span aria-hidden className="size-5 shrink-0" />
        )}
        <span className={cn("truncate", level === 0 && "font-medium")}>{label}</span>
      </div>
      {children}
    </div>
  )
}

// ---- Optional helpers for nested selection ----
type TreeNode = { id: string; children?: TreeNode[] }

function descendantIds(node: TreeNode): string[] {
  return (node.children ?? []).flatMap((c) => [c.id, ...descendantIds(c)])
}

/** Checked state for a node given a set of selected ids: parents are indeterminate when partly selected. */
function treeCheckedState(node: TreeNode, selected: Set<string>): boolean | "indeterminate" {
  const ids = [node.id, ...descendantIds(node)]
  const n = ids.filter((id) => selected.has(id)).length
  return n === 0 ? false : n === ids.length ? true : "indeterminate"
}

/** Toggle a node and all its descendants. */
function toggleTreeNode(node: TreeNode, selected: Set<string>, on: boolean): Set<string> {
  const next = new Set(selected)
  for (const id of [node.id, ...descendantIds(node)]) {
    if (on) next.add(id)
    else next.delete(id)
  }
  return next
}

export { TreeList, TreeListRow, treeCheckedState, toggleTreeNode, descendantIds, type TreeNode }
