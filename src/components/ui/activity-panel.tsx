"use client"

import * as React from "react"
import { AtIcon, BellIcon, CaretDownIcon, ChatCircleIcon, ChatsCircleIcon, MagnifyingGlassIcon, PaperclipIcon, PaperPlaneRightIcon, PlusIcon, SmileyIcon, XIcon } from "@phosphor-icons/react"
import { FileButton } from "./attachment-field"
import { Avatar, AvatarFallback, AvatarImage } from "./avatar"
import { ChoicePill } from "./badge"
import { Button } from "./button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu"
import { IconButton } from "./icon-button"
import { LinkChip } from "./link-chip"
import type { FieldDef, Person } from "../../lib/records"
import { valueText } from "../../lib/records"
import { cn } from "../../lib/utils"

// Comments and revision history of a record. MEASURED 31 Dec 2026: closed it is a 72px bar with "Add a comment..." and the number of
// comments; open it takes the lower half: a 52px header with the view menu, a bell and a cross, the list, then the comment box with
// 16px icons and a 32px send button. A change is a #f2f4f8 card with 9px spaced capitals per field: new text on light green, removed
// text struck through in red, new pills with a green outline and a plus. GUESS: how a comment itself looks.
// Put it in RecordSheet's or RecordDetail's `footer`.
export type FieldChange = { field: FieldDef; from: unknown; to: unknown }
export type ActivityEntry =
  | { id: string; type: "comment"; person: Person; at: Date; text: string; resolved?: boolean }
  | { id: string; type: "change"; person: Person; at: Date; /** Default "Ada edited this record". */ text?: string; changes: FieldChange[] }
type View = "all" | "history" | "comments"
const views: Record<View, string> = { all: "All activity", history: "Revision history", comments: "All comments" }

function ago(at: Date, now: Date) {
  const m = Math.round((+now - +at) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  if (m < 1440) return `${Math.round(m / 60)}h ago`
  return m < 10080 ? `${Math.round(m / 1440)}d ago` : at.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: at.getFullYear() === now.getFullYear() ? undefined : "numeric" })
}

const Face = ({ person }: { person: Person }) => <Avatar className="size-6 text-[10px]">{person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}<AvatarFallback>{person.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>

/** What changed in one field: pills and links per value, the rest as text. */
function ChangeValue({ field, from, to }: FieldChange) {
  if (field.type === "singleSelect" || field.type === "multiSelect" || field.type === "link") {
    const a = ([] as unknown[]).concat(from ?? []).map(String), b = ([] as unknown[]).concat(to ?? []).map(String)
    return (
      <div className="flex flex-wrap gap-1.5 py-0.5">
        {[...a.filter((x) => !b.includes(x)).map((x) => [x, "removed"]), ...b.map((x) => [x, a.includes(x) ? "" : "added"])].map(([id, state]) => {
          const c = field.choices?.find((x) => x.id === id), name = c?.name ?? id
          return (
            <span key={id + state} className={cn("relative inline-flex", state && "outline-[1.5px] outline-offset-1", field.type === "link" ? "rounded-chip" : "rounded-full", state === "added" && "outline-choice-green-light1", state === "removed" && "line-through opacity-60 outline-choice-red-light1")}>
              {state && <span className="sr-only">{state}: </span>}
              {field.type === "link" ? <LinkChip variant="field">{name}</LinkChip> : <ChoicePill color={c?.color}>{name}</ChoicePill>}
              {state === "added" && field.type !== "link" && <span aria-hidden className="absolute -top-1.5 -right-1.5 grid size-3 place-content-center rounded-full bg-choice-green-light1"><PlusIcon className="size-2" weight="bold" /></span>}
            </span>
          )
        })}
      </div>
    )
  }
  const a = field.type === "checkbox" ? (from ? "Checked" : "Unchecked") : valueText(field, from), b = field.type === "checkbox" ? (to ? "Checked" : "Unchecked") : valueText(field, to)
  return <p className="break-words">{a && <><del className="bg-choice-red-light2/50 text-danger">{a}</del> </>}{b && <ins className="bg-choice-green-light2/50 no-underline">{b}</ins>}</p>
}

function Entry({ entry, now, you }: { entry: ActivityEntry; now: Date; you?: string }) {
  const who = entry.person.id === you ? "You" : entry.person.name
  return (
    <li className="flex gap-1.5">
      <Face person={entry.person} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3 pb-1 text-[11px] leading-[16.5px]"><span>{entry.type === "comment" ? <b className="font-semibold">{who}</b> : (entry.text ?? `${who} edited this record`)}</span><time dateTime={entry.at.toISOString()} title={entry.at.toLocaleString()} className="shrink-0">{ago(entry.at, now)}</time></div>
        {entry.type === "comment"
          ? <p className={cn("break-words whitespace-pre-line", entry.resolved && "text-ink-muted")}>{entry.text.split(/(@\[[^\]]+\])/).map((t, i) => t.startsWith("@[") ? <span key={i} className="rounded-full bg-collaborator px-1.5">@{t.slice(2, -1)}</span> : t)}</p>
          : <div className="flex flex-col gap-1.5 rounded-control bg-collaborator p-2">{entry.changes.map((c) => <div key={c.field.id}><div className="text-[9px] leading-[13.5px] font-medium tracking-[0.9px] uppercase">{c.field.name}</div><div className="pt-1"><ChangeValue {...c} /></div></div>)}</div>}
      </div>
    </li>
  )
}

const emoji = ["👍", "👎", "❤️", "😄", "🎉", "👀", "🙏", "✅", "❌", "🔥", "🚀", "🤔"]

function ActivityPanel({
  entries, person, onComment, onAttach, people = [], open: openProp, onOpenChange, view: viewProp, notify, onNotifyChange, now = new Date(), className,
}: {
  entries: ActivityEntry[]
  /** The person who looks: the avatar in the closed bar, and "You" in the list. */
  person: Person
  /** Mentions are written as @[Ada Okafor]. Leave out to hide the comment box. */
  onComment?: (text: string) => void
  /** Shows the paperclip. */
  onAttach?: (files: File[]) => void
  /** People you can mention. */
  people?: Person[]
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The view it starts with. Default: all comments. */
  view?: View
  /** Shows the bell menu. */
  notify?: "all" | "mentions"
  onNotifyChange?: (value: "all" | "mentions") => void
  now?: Date
  className?: string
}) {
  const [openState, setOpenState] = React.useState(false)
  const open = openProp ?? openState
  const setOpen = (o: boolean) => { setOpenState(o); onOpenChange?.(o) }
  const [view, setView] = React.useState<View>(viewProp ?? "comments")
  const [query, setQuery] = React.useState<string | null>(null)
  const [text, setText] = React.useState("")
  const box = React.useRef<HTMLTextAreaElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const comments = entries.filter((e) => e.type === "comment")
  const q = (query ?? "").trim().toLowerCase()
  const shown = entries.filter((e) => (view === "all" || (e.type === "comment") === (view === "comments")) && (!q || (e.type === "comment" && e.text.toLowerCase().includes(q)))).sort((a, b) => +a.at - +b.at)
  React.useEffect(() => { if (open && list.current) list.current.scrollTop = list.current.scrollHeight }, [open, view, entries.length])
  const send = () => { const t = text.trim(); if (t) { onComment?.(t); setText("") } }
  const insert = (s: string) => {
    const el = box.current, at = el?.selectionStart ?? text.length
    setText(text.slice(0, at) + s + text.slice(at))
    setTimeout(() => { el?.focus(); el?.setSelectionRange(at + s.length, at + s.length) })
  }
  const tool = "text-ink [&_svg]:size-4"
  if (!open) return (
    <button type="button" aria-label={onComment ? "Add a comment" : "Show activity"} data-slot="activity-panel" onClick={() => { setOpen(true); setTimeout(() => box.current?.focus()) }} className={cn("flex h-[72px] w-full shrink-0 cursor-pointer items-center gap-2 border-t border-hairline px-[72px] text-left text-body text-ink-muted outline-none hover:text-ink focus-visible:shadow-focus max-sm:px-4", className)}>
      {onComment && <><Face person={person} />Add a comment...</>}
      <span className="ml-auto flex items-center gap-2"><ChatCircleIcon className="size-4" />{comments.length ? `${comments.length} comment${comments.length > 1 ? "s" : ""}` : "No comments yet"}</span>
    </button>
  )
  return (
    <section data-slot="activity-panel" aria-label="Activity" className={cn("flex h-[45%] min-h-[300px] shrink-0 flex-col border-t border-hairline bg-canvas text-body text-ink", className)}>
      <header className="flex h-[52px] shrink-0 items-center gap-1 border-b border-hairline pr-[72px] pl-16 max-sm:px-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" className="mr-auto font-normal data-[state=open]:bg-hover">{views[view]}<CaretDownIcon /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuRadioGroup value={view} onValueChange={(v) => setView(v as View)}>
              <DropdownMenuRadioItem value="all">All activity</DropdownMenuRadioItem><DropdownMenuRadioItem value="history">Revision history</DropdownMenuRadioItem>
              <DropdownMenuSeparator /><DropdownMenuRadioItem value="comments">All comments</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {view === "comments" && (query === null
          ? <IconButton label="Search comments" icon={<MagnifyingGlassIcon />} className={tool} onClick={() => setQuery("")} />
          : <input autoFocus aria-label="Search comments" placeholder="Search comments" value={query} onChange={(e) => setQuery(e.target.value)} onBlur={() => { if (!query) setQuery(null) }} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setQuery(null) } }} className="h-7 w-44 min-w-0 rounded-control px-2 shadow-field outline-none placeholder:text-ink-placeholder focus:shadow-focus" />)}
        {onNotifyChange && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" aria-label="Notifications" className="gap-2 px-1.5"><BellIcon className="size-4" /><CaretDownIcon className="size-3" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuRadioGroup value={notify} onValueChange={(v) => onNotifyChange(v as "all" | "mentions")}><DropdownMenuRadioItem value="all">Notify me about all comments</DropdownMenuRadioItem><DropdownMenuRadioItem value="mentions">Notify me only for @mentions</DropdownMenuRadioItem></DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <IconButton label="Close" icon={<XIcon />} className={tool} onClick={() => setOpen(false)} />
      </header>
      <div ref={list} tabIndex={0} aria-label={views[view]} className="min-h-0 flex-1 overflow-y-auto px-[72px] py-6 outline-none max-sm:px-4">
        {shown.length ? <ul aria-live="polite" className="flex flex-col gap-4">{shown.map((e) => <Entry key={e.id} entry={e} now={now} you={person.id} />)}</ul> : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <ChatsCircleIcon weight="duotone" className="mb-3 size-9 text-ink-placeholder" />
            <p className="font-medium">{q ? "No comments found" : view === "history" ? "No changes yet" : "Start a conversation"}</p>
            {!q && view !== "history" && <p className="mt-1 max-w-[260px] text-[11px] leading-[16.5px] text-ink-muted">Ask questions and work together with your team.</p>}
          </div>
        )}
      </div>
      {onComment && (
        <form className="shrink-0 border-t border-hairline px-[72px] py-3 max-sm:px-4" onSubmit={(e) => { e.preventDefault(); send() }}>
          <textarea ref={box} rows={1} aria-label="Leave a comment" placeholder="Leave a comment" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send() } }} className="block max-h-32 w-full resize-none [field-sizing:content] bg-transparent py-1.5 leading-[18px] outline-none placeholder:text-ink-muted" />
          <div className="mt-1 flex items-center gap-0.5">
            {onAttach && <FileButton multiple variant="ghost" size="icon" aria-label="Attach files" className={cn(tool, "-ml-1.5")} onFiles={onAttach}><PaperclipIcon /></FileButton>}
            {people.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label="Mention someone" className={tool}><AtIcon /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-60" onCloseAutoFocus={(e) => e.preventDefault()}>{people.map((p) => <DropdownMenuItem key={p.id} onSelect={() => insert(`@[${p.name}] `)}><Face person={p} />{p.name}</DropdownMenuItem>)}</DropdownMenuContent>
              </DropdownMenu>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label="Add emoji" className={tool}><SmileyIcon /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="grid min-w-0 grid-cols-6 p-2" onCloseAutoFocus={(e) => e.preventDefault()}>{emoji.map((x) => <DropdownMenuItem key={x} aria-label={x} className="size-8 justify-center p-0 text-[16px]" onSelect={() => insert(x)}>{x}</DropdownMenuItem>)}</DropdownMenuContent>
            </DropdownMenu>
            <Button type="submit" aria-label="Send comment" disabled={!text.trim()} className={cn("ml-auto size-8 p-0", text.trim() ? "bg-focus text-on-dark hover:bg-choice-blue-dark1" : "bg-collaborator")}><PaperPlaneRightIcon className="size-4" /></Button>
          </div>
        </form>
      )}
    </section>
  )
}

export { ActivityPanel }
