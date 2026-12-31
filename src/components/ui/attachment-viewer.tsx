"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { ArrowLineRightIcon, CaretLeftIcon, CaretRightIcon, PaperclipIcon, PencilSimpleIcon, TrashIcon, XIcon } from "@phosphor-icons/react"
import { Button } from "./button"
import type { AttachmentValue } from "../../lib/records"
import { cn } from "../../lib/utils"

// Full-screen attachment viewer. MEASURED 31 Dec 2026: 90% black over the page, the file name in 14px at the top, a 96px wide click area
// with a 64px arrow at each side, 28px thumbnails at the bottom, actions and a blue Download at the right, type and size in 11px at the
// left. The optional side panel is 308px #31353e, in Airtable it holds the comments. Arrow keys switch, Escape closes.
export type ViewerFile = AttachmentValue & { /** Bytes. */ size?: number }

const sizeText = (n: number) => (n < 1000 ? `${n} B` : n < 1e6 ? `${(n / 1000).toFixed(1)} KB` : `${(n / 1e6).toFixed(1)} MB`)

function AttachmentViewer({ files, openId, onOpenChange, onRemove, onRename, onReorder, onDownload, sidebar, sidebarTitle = "Comments" }: {
  files: ViewerFile[]
  /** Id of the file shown; null = closed. */
  openId: string | null
  onOpenChange: (id: string | null) => void
  onRemove?: (id: string) => void
  onRename?: (id: string, name: string) => void
  /** Shows the two arrows that move the file one place. */
  onReorder?: (files: ViewerFile[]) => void
  onDownload: (file: ViewerFile) => void
  /** Content of the dark side panel. */
  sidebar?: React.ReactNode
  sidebarTitle?: string
}) {
  const [panel, setPanel] = React.useState(true)
  const [draft, setDraft] = React.useState<string | null>(null)
  const i = files.findIndex((f) => f.id === openId), file = files[i]
  const go = (n: number) => { if (files[i + n]) { setDraft(null); onOpenChange(files[i + n].id) } }
  const move = (n: number) => { const next = [...files]; next.splice(i + n, 0, ...next.splice(i, 1)); onReorder?.(next) }
  const ring = "outline-none focus-visible:ring-2 focus-visible:ring-choice-blue-light1"
  const small = cn("grid size-8 cursor-pointer place-content-center rounded-chip hover:bg-white/10 disabled:cursor-default disabled:opacity-30 [&_svg]:size-4", ring)
  const side = "absolute top-16 bottom-16 grid w-24 cursor-pointer place-content-center opacity-60 hover:opacity-100 [&_svg]:size-16 max-sm:w-12 max-sm:[&_svg]:size-8"
  const type = file && (/\.(\w{2,5})$/.exec(file.name)?.[1] ?? "file").toUpperCase()
  return (
    <DialogPrimitive.Root open={!!file} onOpenChange={(o) => { if (!o) { setDraft(null); onOpenChange(null) } }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          data-slot="attachment-viewer" aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}
          onKeyDown={(e) => { if ((e.target as HTMLElement).closest("input,textarea,[contenteditable=true]")) return; if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1) }}
          className="fixed inset-0 z-50 flex bg-black/90 text-body text-on-dark outline-none"
        >
          {file && (
            <div className="relative min-w-0 flex-1" onClick={(e) => { if (e.target === e.currentTarget) onOpenChange(null) }}>
              <DialogPrimitive.Close aria-label="Close" className={cn("absolute top-2 left-2 z-10", small)}><XIcon /></DialogPrimitive.Close>
              <DialogPrimitive.Title asChild>
                <div className="pointer-events-none absolute inset-x-12 top-3 flex justify-center text-[14px] leading-[18px]" style={{ fontFamily: "inherit", fontWeight: 400, letterSpacing: 0 }}>
                  {draft === null ? <span className="truncate">{file.name}</span> : (
                    <input autoFocus aria-label="File name" value={draft} onChange={(e) => setDraft(e.target.value)} className={cn("pointer-events-auto -mt-1 h-7 w-72 rounded-xs bg-white/10 px-2 text-center", ring)}
                      onBlur={() => { const n = draft.trim(); setDraft(null); if (n && n !== file.name) onRename?.(file.id, n) }}
                      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { e.stopPropagation(); setDraft(null) } }} />
                  )}
                </div>
              </DialogPrimitive.Title>
              <div className="pointer-events-none absolute inset-x-24 inset-y-16 grid place-items-center max-sm:inset-x-4">
                {file.thumbnailUrl
                  ? <img src={file.url} alt={file.name} className="pointer-events-auto max-h-full max-w-full object-contain [max-height:calc(100vh-128px)]" />
                  : <div className="flex flex-col items-center gap-3 text-ink-placeholder"><PaperclipIcon className="size-16" />No preview for this file</div>}
              </div>
              {i > 0 && <button type="button" aria-label="Previous attachment" onClick={() => go(-1)} className={cn(side, "left-0", ring)}><CaretLeftIcon weight="thin" /></button>}
              {i < files.length - 1 && <button type="button" aria-label="Next attachment" onClick={() => go(1)} className={cn(side, "right-0", ring)}><CaretRightIcon weight="thin" /></button>}
              <div className="absolute inset-x-4 bottom-4 flex h-7 items-center justify-between gap-4">
                <span className="flex-1 truncate font-mono text-[11px] max-sm:hidden">{type}{file.size !== undefined && ` • ${sizeText(file.size)}`}</span>
                <div className="flex max-w-[40%] gap-1.5 overflow-x-auto">
                  {files.map((f) => (
                    <button key={f.id} type="button" aria-label={`Show ${f.name}`} aria-current={f === file} onClick={() => onOpenChange(f.id)} className={cn("grid size-7 shrink-0 cursor-pointer place-content-center overflow-hidden rounded-[2px] border-2 border-transparent opacity-60 aria-[current=true]:border-on-dark aria-[current=true]:opacity-100", ring)}>
                      {f.thumbnailUrl ? <img src={f.thumbnailUrl} alt="" className="size-6 object-cover" /> : <PaperclipIcon className="size-4" />}
                    </button>
                  ))}
                </div>
                <div className="flex flex-1 items-center justify-end">
                  {onReorder && files.length > 1 && <><button type="button" aria-label="Move attachment left" disabled={i === 0} className={small} onClick={() => move(-1)}><CaretLeftIcon /></button><button type="button" aria-label="Move attachment right" disabled={i === files.length - 1} className={small} onClick={() => move(1)}><CaretRightIcon /></button></>}
                  {onRemove && <button type="button" aria-label="Remove attachment" className={small} onClick={() => { const next = files[i + 1] ?? files[i - 1]; onOpenChange(next?.id ?? null); onRemove(file.id) }}><TrashIcon /></button>}
                  {onRename && <button type="button" aria-label="Rename attachment" className={small} onClick={() => setDraft(file.name)}><PencilSimpleIcon /></button>}
                  <Button className="ml-2 bg-focus text-on-dark shadow-none hover:bg-choice-blue-dark1" onClick={() => onDownload(file)}>Download</Button>
                </div>
              </div>
            </div>
          )}
          {sidebar && (panel ? (
            <aside aria-label={sidebarTitle} className="flex w-[308px] shrink-0 flex-col bg-action-primary-hover px-4 max-md:hidden">
              <header className="flex h-[54px] shrink-0 items-center justify-between border-b border-white/20">{sidebarTitle}<button type="button" aria-label="Hide panel" className={small} onClick={() => setPanel(false)}><ArrowLineRightIcon /></button></header>
              <div className="min-h-0 flex-1 overflow-y-auto py-4">{sidebar}</div>
            </aside>
          ) : <button type="button" aria-label="Show panel" className={cn("absolute top-3 right-3 z-10 rotate-180 max-md:hidden", small)} onClick={() => setPanel(true)}><ArrowLineRightIcon /></button>)}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { AttachmentViewer }
