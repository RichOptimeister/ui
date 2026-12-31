"use client"

import * as React from "react"
import { DropdownMenu as MenuPrimitive } from "radix-ui"
import { CaretDownIcon, CheckIcon, CodeIcon, LinkIcon, ListBulletsIcon, ListChecksIcon, ListNumbersIcon, TextBIcon, TextItalicIcon, TextStrikethroughIcon } from "@phosphor-icons/react"
import { domToMarkdown, markdownToHtml, safeHref } from "../../lib/rich-text"
import { cn } from "../../lib/utils"

// Long text with formatting. The value is Markdown, as in Airtable's API. MEASURED 31 Dec 2026: the normal white field with 4px 8px
// padding, 24px/500 headings on 36px lines, lists indented 28px, 16px blue checkboxes. While you type, a dark #31353e bar shows 16px
// below it: a 138px "Paragraph" select, then 22px buttons with 14px icons that wrap. GUESS: heading 2 and 3, quote and code styles.
// Shortcuts: the browser's own Ctrl/Cmd+B and I, and Ctrl/Cmd+Enter to tick a checklist item.
const content = cn(
  "text-body [overflow-wrap:anywhere] text-ink [&_h1]:text-[24px] [&_h1]:leading-9 [&_h1]:font-medium [&_h2]:text-[20px] [&_h2]:leading-[30px] [&_h2]:font-medium [&_h3]:text-[17px] [&_h3]:leading-[25.5px] [&_h3]:font-medium [&_:is(h1,h2,h3)]:[font-family:inherit]",
  "[&_:is(p,li)]:leading-[23.5px] [&_strong]:font-semibold [&_b]:font-semibold [&_a]:text-focus [&_a]:underline [&_code]:rounded-chip [&_code]:bg-hover [&_code]:px-1 [&_code]:font-mono [&_code]:text-[12px]",
  "[&_ol]:list-decimal [&_ol]:pl-8 [&_ul]:list-disc [&_ul]:pl-8 [&_[data-checklist]]:list-none [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-3 [&_blockquote]:text-ink-muted [&_pre]:my-1 [&_pre]:rounded-chip [&_pre]:bg-surface-subtle [&_pre]:p-2 [&_pre]:font-mono [&_pre]:text-[12px] [&_pre]:whitespace-pre-wrap",
  // Checklist boxes are drawn with CSS, so the text stays plain and editable.
  "[&_[data-checked]]:relative [&_[data-checked]]:leading-[19.5px] [&_[data-checked]]:before:absolute [&_[data-checked]]:before:top-[4px] [&_[data-checked]]:before:-left-6 [&_[data-checked]]:before:size-3 [&_[data-checked]]:before:rounded-[2px] [&_[data-checked]]:before:border-[1.5px] [&_[data-checked]]:before:border-checkbox-outline [&_[data-checked]]:before:content-['']",
  "[&_[data-checked=true]]:before:border-focus [&_[data-checked=true]]:before:bg-focus [&_[data-checked=true]]:after:absolute [&_[data-checked=true]]:after:top-[5.5px] [&_[data-checked=true]]:after:-left-[20px] [&_[data-checked=true]]:after:h-[7px] [&_[data-checked=true]]:after:w-1 [&_[data-checked=true]]:after:rotate-45 [&_[data-checked=true]]:after:border-r-[1.5px] [&_[data-checked=true]]:after:border-b-[1.5px] [&_[data-checked=true]]:after:border-on-dark [&_[data-checked=true]]:after:content-['']"
)

/** Read-only formatted text. */
function RichText({ value, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & { value: string }) {
  const html = React.useMemo(() => ({ __html: markdownToHtml(value) }), [value])
  return <div data-slot="rich-text" className={cn(content, className)} dangerouslySetInnerHTML={html} {...props} />
}

const blocks = { p: "Paragraph", h1: "Heading 1", h2: "Heading 2", h3: "Heading 3", blockquote: "Quote", pre: "Code block" }
type Block = keyof typeof blocks
type Active = { block: Block; bold: boolean; italic: boolean; strike: boolean; code: boolean; link: boolean; list: "" | "ol" | "ul" | "check" }
const none: Active = { block: "p", bold: false, italic: false, strike: false, code: false, link: false, list: "" }

function RichTextField({
  value, onValueChange, placeholder, disabled, minHeight = 99, className, id, "aria-label": label = "Text",
}: {
  /** Markdown. */
  value: string
  onValueChange: (markdown: string) => void
  placeholder?: string
  disabled?: boolean
  minHeight?: number
  className?: string
  id?: string
  "aria-label"?: string
}) {
  const wrap = React.useRef<HTMLDivElement>(null)
  const editor = React.useRef<HTMLDivElement>(null)
  const range = React.useRef<Range | null>(null)
  const last = React.useRef<string | null>(null)
  const [focused, setFocused] = React.useState(false)
  const [menu, setMenu] = React.useState(false)
  const [active, setActive] = React.useState(none)
  const [link, setLink] = React.useState<string | null>(null)

  // The browser owns the text while you type; only a value from outside is written into it.
  React.useLayoutEffect(() => {
    if (editor.current && value !== last.current) { editor.current.innerHTML = value ? markdownToHtml(value) : "<p><br></p>"; last.current = value }
  }, [value])

  React.useEffect(() => {
    const read = () => {
      const s = getSelection(), root = editor.current
      if (!root || !s?.rangeCount || !root.contains(s.anchorNode)) return
      range.current = s.getRangeAt(0).cloneRange()
      const at = (s.anchorNode instanceof Element ? s.anchorNode : s.anchorNode?.parentElement)!
      const block = at.closest("h1,h2,h3,blockquote,pre")?.tagName.toLowerCase() as Block | undefined
      const list = at.closest("ul,ol") as HTMLElement | null
      setActive({ block: block ?? "p", bold: document.queryCommandState("bold") && !/^h/.test(block ?? ""), italic: document.queryCommandState("italic"), strike: document.queryCommandState("strikeThrough"), code: !!at.closest("code"), link: !!at.closest("a"), list: !list ? "" : list.tagName === "OL" ? "ol" : list.dataset.checklist !== undefined ? "check" : "ul" })
    }
    document.addEventListener("selectionchange", read)
    return () => document.removeEventListener("selectionchange", read)
  }, [])

  const save = () => { if (editor.current) { last.current = domToMarkdown(editor.current); if (last.current !== value) onValueChange(last.current) } }
  const restore = () => {
    editor.current?.focus()
    const s = getSelection()
    if (range.current && s) { s.removeAllRanges(); s.addRange(range.current) }
  }
  // execCommand is old, but every browser has it and it keeps the browser's own undo working.
  const run = (command: string, argument?: string) => { restore(); document.execCommand("styleWithCSS", false, "false"); document.execCommand(command, false, argument) }
  const current = () => { const n = getSelection()?.anchorNode; return (n instanceof Element ? n : n?.parentElement) ?? null }
  /** Chrome puts a new list inside the paragraph; lift it out, so blocks stay flat. */
  const tidy = () => editor.current?.querySelectorAll("p > ul, p > ol").forEach((l) => {
    const s = getSelection(), keep = s?.rangeCount ? [s.anchorNode, s.anchorOffset] as const : null
    l.parentElement!.replaceWith(l)
    if (keep?.[0]) s!.collapse(keep[0], keep[1])
  })
  const toggleList = (kind: "ol" | "ul" | "check") => {
    if (active.list === kind) run(kind === "ol" ? "insertOrderedList" : "insertUnorderedList")
    else {
      if (kind === "ol" ? active.list !== "ol" : !active.list || active.list === "ol") run(kind === "ol" ? "insertOrderedList" : "insertUnorderedList")
      else restore()
      tidy()
      const list = current()?.closest("ul")
      if (list && kind === "check") { list.dataset.checklist = ""; list.querySelectorAll("li").forEach((li) => { li.dataset.checked ??= "false" }) }
      if (list && kind === "ul") { delete list.dataset.checklist; list.querySelectorAll("li").forEach((li) => { delete li.dataset.checked }) }
    }
    tidy()
    save()
  }
  const toggleCode = () => {
    restore()
    const s = getSelection()!, inside = current()?.closest("code")
    if (inside) { s.selectAllChildren(inside); const t = inside.textContent ?? ""; inside.replaceWith(t) }
    else if (!s.isCollapsed) { const d = document.createElement("code"); d.textContent = s.toString(); document.execCommand("insertHTML", false, d.outerHTML) }
    save()
  }
  const applyLink = () => {
    const typed = (link ?? "").trim(), href = typed && (safeHref(typed) ?? safeHref(typed.includes("@") && !typed.includes("/") ? `mailto:${typed}` : `https://${typed}`))
    setLink(null)
    restore()
    if (!href) document.execCommand("unlink")
    else if (getSelection()!.isCollapsed && !active.link) { const a = document.createElement("a"); a.href = href; a.textContent = typed; document.execCommand("insertHTML", false, a.outerHTML) }
    else { const a = current()?.closest("a"); if (a) getSelection()!.selectAllChildren(a); document.execCommand("createLink", false, href) }
    save()
  }
  const tick = (li: HTMLElement) => { li.dataset.checked = String(li.dataset.checked !== "true"); save() }

  const tools: ([string, React.ReactNode, boolean, () => void] | null)[] = [
    ["Numbered list", <ListNumbersIcon key="i" />, active.list === "ol", () => toggleList("ol")],
    ["Checklist", <ListChecksIcon key="i" />, active.list === "check", () => toggleList("check")],
    ["Bulleted list", <ListBulletsIcon key="i" />, active.list === "ul", () => toggleList("ul")],
    null,
    ["Bold", <TextBIcon key="i" weight="bold" />, active.bold, () => { run("bold"); save() }],
    ["Italic", <TextItalicIcon key="i" />, active.italic, () => { run("italic"); save() }],
    ["Strikethrough", <TextStrikethroughIcon key="i" />, active.strike, () => { run("strikeThrough"); save() }],
    ["Code", <CodeIcon key="i" />, active.code, toggleCode],
    ["Link", <LinkIcon key="i" />, active.link, () => setLink(current()?.closest("a")?.getAttribute("href") ?? "")],
  ]
  const ring = "outline-none focus-visible:ring-2 focus-visible:ring-choice-blue-light1"
  const empty = !value.trim()
  return (
    <div
      ref={wrap}
      data-slot="rich-text-field"
      className={cn("w-full min-w-0", className)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!wrap.current?.contains(e.relatedTarget as Node)) { setFocused(false); setLink(null) } }}
    >
      <div className={cn("relative rounded-control bg-canvas shadow-field transition-shadow duration-[85ms] ease-in hover:shadow-field-hover", focused && "shadow-focus hover:shadow-focus", disabled && "pointer-events-none opacity-40")}>
        {empty && active.list === "" && placeholder && <div aria-hidden className="pointer-events-none absolute top-1 left-2 text-body leading-[23.5px] text-ink-placeholder">{placeholder}</div>}
        <div
          ref={editor} id={id} role="textbox" aria-multiline aria-label={label} contentEditable={!disabled} suppressContentEditableWarning
          className={cn(content, "px-2 py-1 outline-none [&_a]:cursor-pointer")} style={{ minHeight }}
          onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
          onInput={save}
          onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")) }}
          onDrop={(e) => e.preventDefault()}
          onClick={(e) => {
            const li = (e.target as HTMLElement).closest<HTMLElement>("li[data-checked]")
            if (li && e.clientX < li.getBoundingClientRect().left) tick(li)
            const a = (e.target as HTMLElement).closest("a")
            if (a && (e.metaKey || e.ctrlKey)) window.open(a.href, "_blank", "noreferrer")
          }}
          onKeyDown={(e) => {
            const li = current()?.closest<HTMLElement>("li[data-checked]")
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && li) { e.preventDefault(); tick(li) }
            // A new item starts unticked: the browser copies the one above it.
            else if (e.key === "Enter" && li) setTimeout(() => { const next = current()?.closest<HTMLElement>("li[data-checked]"); if (next && next !== li) { next.dataset.checked = "false"; save() } })
            if (e.key === "Escape") { e.stopPropagation(); (e.currentTarget as HTMLElement).blur() }
          }}
        />
      </div>
      {(focused || menu) && !disabled && (
        <div role="toolbar" aria-label="Formatting" className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-0.5 rounded-chip bg-action-primary-hover p-1 text-body text-surface-subtle" onMouseDown={(e) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault() }}>
          <MenuPrimitive.Root modal={false} open={menu} onOpenChange={setMenu}>
            <MenuPrimitive.Trigger className={cn("mr-1 flex h-[26px] w-[138px] cursor-pointer items-center justify-between rounded-xs bg-white/10 px-1 leading-[18px]", ring)}>{blocks[active.block]}<CaretDownIcon className="size-3.5" /></MenuPrimitive.Trigger>
            <MenuPrimitive.Portal>
              <MenuPrimitive.Content align="start" sideOffset={4} onCloseAutoFocus={(e) => { e.preventDefault(); restore() }} className="z-50 w-[186px] rounded-chip bg-canvas p-3 text-body text-ink shadow-popover-lg outline-none">
                {(Object.keys(blocks) as Block[]).map((b) => (
                  <MenuPrimitive.Item key={b} onSelect={() => { run("formatBlock", b); save() }} className="flex h-9 cursor-pointer items-center justify-between rounded-chip px-2 outline-none data-highlighted:bg-hover">{blocks[b]}{active.block === b && <CheckIcon className="size-3.5" />}</MenuPrimitive.Item>
                ))}
              </MenuPrimitive.Content>
            </MenuPrimitive.Portal>
          </MenuPrimitive.Root>
          {link !== null ? (
            <input
              autoFocus value={link} aria-label="Link address" placeholder="Paste a link, then Enter" onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink() } if (e.key === "Escape") { e.stopPropagation(); setLink(null); restore() } }}
              className="h-[26px] min-w-40 flex-1 rounded-xs bg-white/10 px-2 outline-none placeholder:text-ink-placeholder"
            />
          ) : tools.map((t, i) => t
            ? <button key={t[0]} type="button" aria-label={t[0]} title={t[0]} aria-pressed={t[2]} onClick={t[3]} className={cn("grid size-[22px] cursor-pointer place-content-center rounded-chip hover:bg-white/10 aria-pressed:bg-white/20 [&_svg]:size-3.5", ring)}>{t[1]}</button>
            : <span key={i} aria-hidden className="mx-1 h-[26px] w-px bg-white/30" />)}
        </div>
      )}
    </div>
  )
}

export { RichTextField, RichText }
