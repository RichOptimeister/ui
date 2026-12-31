"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowsOutSimpleIcon, ArrowUpIcon, ClipboardTextIcon, CopyIcon, LinkIcon, TrashIcon } from "@phosphor-icons/react"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "./context-menu"

// The right-click menu of a record in a kanban, grid, gallery or list. MEASURED 31 Dec 2026: 240px, 34px rows, 16px icons, in this
// order: insert above/below, duplicate, expand, copy URL, copy ID, delete in red. Only the actions you pass show up.
function RecordMenu({ children, onInsertAbove, onInsertBelow, onDuplicate, onExpand, onCopyUrl, onCopyId, onDelete }: {
  /** One element: the card or row. */
  children: React.ReactElement
  onInsertAbove?: () => void; onInsertBelow?: () => void; onDuplicate?: () => void; onExpand?: () => void; onCopyUrl?: () => void; onCopyId?: () => void; onDelete?: () => void
}) {
  const groups: [string, React.ReactNode, (() => void) | undefined][][] = [
    [["Insert record above", <ArrowUpIcon key="i" />, onInsertAbove], ["Insert record below", <ArrowDownIcon key="i" />, onInsertBelow]],
    [["Duplicate record", <CopyIcon key="i" />, onDuplicate], ["Expand record", <ArrowsOutSimpleIcon key="i" />, onExpand]],
    [["Copy record URL", <LinkIcon key="i" />, onCopyUrl], ["Copy record ID", <ClipboardTextIcon key="i" />, onCopyId]],
    [["Delete record", <TrashIcon key="i" />, onDelete]],
  ]
  const shown = groups.map((g) => g.filter((i) => i[2])).filter((g) => g.length)
  if (!shown.length) return children
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-60">
        {shown.map((g, i) => (
          <React.Fragment key={g[0][0]}>
            {i > 0 && <ContextMenuSeparator />}
            {g.map(([label, icon, act]) => <ContextMenuItem key={label} onSelect={act} className={label === "Delete record" ? "text-danger focus:text-danger [&_svg]:text-ink" : undefined}>{icon}{label}</ContextMenuItem>)}
          </React.Fragment>
        ))}
      </ContextMenuContent>
    </ContextMenu>
  )
}

export { RecordMenu }
