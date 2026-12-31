"use client"

import * as React from "react"
import { DotsSixVerticalIcon, DotsThreeIcon, DownloadSimpleIcon, PaperclipIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react"
import { AttachmentViewer } from "./attachment-viewer"
import { Button } from "./button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { cn } from "../../lib/utils"

// Attachment field: a 36px "Attach file" button and a grid of 7:5 thumbnails with the file name under each.
// layout="cards" is Airtable's own record page version (MEASURED 31 Dec 2026). file-drop.tsx is the upload box on forms. AttachmentThumbs is the list-cell version. The app does the upload: `onAdd` gets the files.
export type Attachment = { id: string; name: string; url: string; /** Image to show. Without it a paperclip shows. */ thumbnailUrl?: string; /** Bytes, shown in the viewer. */ size?: number }

/** Button that opens the file picker. */
function FileButton({ onFiles, accept, multiple, children, ...props }: Omit<React.ComponentProps<typeof Button>, "onClick" | "asChild"> & { onFiles: (files: File[]) => void; accept?: string; multiple?: boolean }) {
  const input = React.useRef<HTMLInputElement>(null)
  return (
    <>
      <Button type="button" onClick={() => input.current?.click()} {...props}>{children}</Button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = "" // so the same file can be picked again
          if (files.length) onFiles(files)
        }} />
    </>
  )
}

function AttachmentField({
  value, onAdd, onRemove, onRename, onReorder, layout = "grid", accept, disabled, className, ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  value: Attachment[]
  /** The button shows "Uploading…" until this settles. */
  onAdd?: (files: File[]) => void | Promise<void>
  onRemove?: (id: string) => void
  onRename?: (id: string, name: string) => void
  /** Cards can then be dragged, or moved with Alt and the arrow keys on the handle. */
  onReorder?: (value: Attachment[]) => void
  /** grid = small 7:5 thumbnails. cards = Airtable's large cards on record pages; with room, two in a row. */
  layout?: "grid" | "cards"
  accept?: string
  disabled?: boolean
}) {
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")
  const add = async (files: File[]) => {
    setBusy(true)
    setError("")
    try { await onAdd?.(files) } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
    setBusy(false)
  }
  const [viewing, setViewing] = React.useState<string | null>(null)
  const cards = layout === "cards"
  return (
    <div data-slot="attachment-field" className={cn("[container-type:inline-size] flex flex-col gap-2 text-body text-ink", className)} {...props}>
      {(onAdd || (cards && value.length > 1)) && (
        <div className="flex gap-2">
          {onAdd && <FileButton multiple accept={accept} disabled={disabled || busy} onFiles={(f) => void add(f)} className={cn("self-start", !cards && "h-9 px-3")}><PaperclipIcon />{busy ? "Uploading…" : "Attach file"}</FileButton>}
          {cards && value.length > 1 && (onAdd ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button type="button" size="icon" aria-label="More"><DotsThreeIcon weight="bold" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="start"><DropdownMenuItem onSelect={() => value.forEach(download)}><DownloadSimpleIcon />Download all ({value.length})</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>
          ) : <Button type="button" onClick={() => value.forEach(download)}><DownloadSimpleIcon />Download all ({value.length})</Button>)}
        </div>
      )}
      {error && <p role="alert" className="text-danger">Upload failed: {error}</p>}
      {value.length > 0 && cards && (
        <ul className="grid gap-4 [@container_(min-width:32rem)]:grid-cols-2">{value.map((a, i) => <AttachmentCard key={a.id} {...{ a, i, value, onRemove, onRename, onReorder }} onOpen={() => setViewing(a.id)} />)}</ul>
      )}
      {cards && <AttachmentViewer files={value} openId={viewing} onOpenChange={setViewing} onDownload={download} {...{ onRemove, onRename, onReorder }} />}
      {value.length > 0 && !cards && (
        <ul className="grid grid-cols-3 gap-3">
          {value.map((a) => (
            <li key={a.id} className="min-w-0">
              <a href={a.url} target="_blank" rel="noreferrer" title={a.name} className="block overflow-hidden rounded-control shadow-field outline-none hover:shadow-field-hover focus-visible:shadow-focus">
                <span className="grid aspect-[7/5] w-full place-content-center overflow-hidden bg-surface-subtle">
                  {a.thumbnailUrl ? <img src={a.thumbnailUrl} alt="" className="size-full object-cover" /> : <PaperclipIcon className="size-4 text-ink-muted" />}
                </span>
                <span className="block truncate px-2 py-1.5 text-caption font-medium text-ink-muted">{a.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function download(a: Attachment) {
  const link = document.createElement("a")
  link.href = a.url
  link.download = a.name
  link.rel = "noreferrer"
  link.target = "_blank" // files on another domain open instead: browsers ignore `download` there
  link.click()
}

// MEASURED 31 Dec 2026: 212px preview on #f6f8fc with the whole picture in view, a 29px footer with the name in 11px/500, and on hover a
// blue 2px frame and four 16px icons: rename, download, delete, drag.
function AttachmentCard({ a, i, onOpen, value, onRemove, onRename, onReorder }: Pick<React.ComponentProps<typeof AttachmentField>, "value" | "onRemove" | "onRename" | "onReorder"> & { a: Attachment; i: number; onOpen: () => void }) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const icon = "grid size-6 cursor-pointer place-content-center rounded-chip text-ink-subtle outline-none hover:bg-hover hover:text-ink focus-visible:shadow-focus [&_svg]:size-4"
  const move = (from: number, to: number) => { if (to < 0 || to >= value.length || from === to) return; const next = [...value]; next.splice(to, 0, ...next.splice(from, 1)); onReorder?.(next) }
  const allow = (e: React.DragEvent) => { if (onReorder && e.dataTransfer.types.includes("application/x-attachment")) e.preventDefault() }
  const rename = () => { const n = draft?.trim(); setDraft(null); if (n && n !== a.name) onRename?.(a.id, n) }
  return (
    <li
      className="group/file min-w-0 overflow-hidden rounded-control bg-canvas shadow-field hover:shadow-field-hover"
      draggable={!!onReorder && draft === null}
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("application/x-attachment", String(i)) }}
      onDragEnter={allow}
      onDragOver={allow}
      onDrop={(e) => { const from = e.dataTransfer.getData("application/x-attachment"); if (from) { e.preventDefault(); move(+from, i) } }}
    >
      <button type="button" onClick={onOpen} aria-label={`Open ${a.name}`} className="relative w-full cursor-pointer grid h-[212px] place-content-center bg-surface-subtle outline-none after:absolute after:inset-0 after:rounded-t-control after:border-2 after:border-transparent group-hover/file:after:border-focus focus-visible:after:border-focus">
        {a.thumbnailUrl ? <img src={a.thumbnailUrl} alt="" draggable={false} className="h-[212px] w-full object-contain" /> : <PaperclipIcon className="size-8 text-ink-muted" />}
      </button>
      <div className="flex h-[29px] items-center gap-0.5 pr-1 pl-2">
        {draft === null
          ? <span title={a.name} className="min-w-0 flex-1 truncate text-[11px] leading-[16.5px] font-medium text-ink-muted">{a.name}</span>
          : <input autoFocus aria-label="File name" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={rename} onKeyDown={(e) => { if (e.key === "Enter") rename(); if (e.key === "Escape") { e.stopPropagation(); setDraft(null) } }} className="h-[22px] min-w-0 flex-1 rounded-chip px-1 text-[11px] shadow-focus outline-none" />}
        <span className="flex opacity-0 group-focus-within/file:opacity-100 group-hover/file:opacity-100 [@media(pointer:coarse)]:opacity-100">
          {onRename && <button type="button" aria-label={`Rename ${a.name}`} className={icon} onClick={() => setDraft(a.name)}><PencilSimpleIcon /></button>}
          <button type="button" aria-label={`Download ${a.name}`} className={icon} onClick={() => download(a)}><DownloadSimpleIcon /></button>
          {onRemove && <button type="button" aria-label={`Delete ${a.name}`} className={icon} onClick={() => onRemove(a.id)}><TrashIcon /></button>}
          {onReorder && value.length > 1 && <button type="button" aria-label={`Move ${a.name}`} className={cn(icon, "cursor-grab text-ink-placeholder")} onKeyDown={(e) => { const n = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : 0; if (n && e.altKey) { e.preventDefault(); move(i, i + n) } }}><DotsSixVerticalIcon /></button>}
        </span>
      </div>
    </li>
  )
}

function AttachmentThumbs({ value, max = 3, className, ...props }: Omit<React.ComponentProps<"span">, "children"> & { value: Attachment[]; max?: number }) {
  return (
    <span data-slot="attachment-thumbs" className={cn("flex items-center gap-1", className)} {...props}>
      {value.slice(0, max).map((a) => a.thumbnailUrl
        ? <img key={a.id} src={a.thumbnailUrl} alt={a.name} title={a.name} className="h-6 w-7 rounded-chip object-cover" />
        : <span key={a.id} role="img" aria-label={a.name} title={a.name} className="grid h-6 w-7 place-content-center rounded-chip bg-surface-subtle"><PaperclipIcon className="size-3.5 text-ink-muted" /></span>)}
      {value.length > max && <span className="text-caption text-ink-muted">+{value.length - max}</span>}
    </span>
  )
}

export { AttachmentField, AttachmentThumbs, FileButton }
