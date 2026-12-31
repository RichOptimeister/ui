// Airtable's long text with formatting is stored as Markdown, one block per line. This turns it into safe HTML and back.
// Supports headings 1-3, quotes, numbered lists, bullets, checklists ("[x] done"), code blocks, bold, italic, strike, code, links.
// Text is always escaped and links only allow http, https, mailto and tel, so the HTML is safe to show.
const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
export const safeHref = (href: string) => (/^(https?:\/\/|mailto:|tel:)/i.test(href) ? href : null)

const part = String.raw`((?:\\.|[^\\])+?)`
const inlinePattern = new RegExp([String.raw`\\([\\*_~\x60\[\]()#>.+-])`, "`([^`]+)`", `\\*\\*${part}\\*\\*`, `~~${part}~~`, String.raw`\[((?:\\.|[^\]\\])+)\]\(([^)\s]+)\)`, `(?<![\\w*])\\*${part}\\*(?![\\w*])`, `(?<!\\w)_${part}_(?!\\w)`].join("|"))

function inline(s: string): string {
  const m = inlinePattern.exec(s)
  if (!m) return escapeHtml(s)
  const [all, escaped, code, bold, strike, label, href, star, under] = m
  const italic = star ?? under
  const link = href && safeHref(href)
  const html = escaped ? escapeHtml(escaped)
    : code ? `<code>${escapeHtml(code)}</code>`
    : bold ? `<strong>${inline(bold)}</strong>`
    : strike ? `<s>${inline(strike)}</s>`
    : label ? (link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noreferrer">${inline(label)}</a>` : inline(label))
    : `<em>${inline(italic)}</em>`
  return escapeHtml(s.slice(0, m.index)) + html + inline(s.slice(m.index + all.length))
}

export function markdownToHtml(markdown: string): string {
  const out: string[] = []
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n")
  let list = ""
  const close = () => { if (list) out.push(`</${list === "ol" ? "ol" : "ul"}>`); list = "" }
  const item = (kind: "ol" | "ul" | "check", html: string, checked?: boolean) => {
    if (list !== kind) { close(); out.push(kind === "check" ? '<ul data-checklist="">' : `<${kind}>`); list = kind }
    out.push(`<li${kind === "check" ? ` data-checked="${!!checked}"` : ""}>${html || "<br>"}</li>`)
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    let m: RegExpMatchArray | null
    if (/^```/.test(line)) {
      close()
      const code: string[] = []
      while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i])
      out.push(`<pre>${escapeHtml(code.join("\n")) || "<br>"}</pre>`)
    } else if ((m = line.match(/^(?:[-*] )?\[([ xX])\] ?(.*)$/))) item("check", inline(m[2]), m[1] !== " ")
    else if ((m = line.match(/^[-*+] (.*)$/))) item("ul", inline(m[1]))
    else if ((m = line.match(/^\d+\. (.*)$/))) item("ol", inline(m[1]))
    else {
      close()
      if ((m = line.match(/^(#{1,3}) (.*)$/))) out.push(`<h${m[1].length}>${inline(m[2]) || "<br>"}</h${m[1].length}>`)
      else if ((m = line.match(/^> ?(.*)$/))) out.push(`<blockquote>${inline(m[1]) || "<br>"}</blockquote>`)
      else out.push(`<p>${inline(line) || "<br>"}</p>`)
    }
  }
  close()
  return out.join("")
}

const wraps: Record<string, string> = { B: "**", STRONG: "**", I: "_", EM: "_", S: "~~", STRIKE: "~~", DEL: "~~" }

function inlineMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node.textContent ?? "").replace(/\u00a0/g, " ").replace(/[\\*_~`[\]]/g, "\\$&")
  if (!(node instanceof HTMLElement)) return ""
  if (node.tagName === "BR") return "\n"
  if (node.tagName === "CODE") return node.textContent ? `\`${node.textContent.replace(/`/g, "'")}\`` : ""
  const text = [...node.childNodes].map(inlineMarkdown).join("")
  const mark = wraps[node.tagName]
  if (node.tagName === "A") return safeHref(node.getAttribute("href") ?? "") && text ? `[${text}](${node.getAttribute("href")!.replace(/[\s)]/g, encodeURIComponent)})` : text
  if (!mark || !text.trim()) return text
  const [, before, core, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)! // spaces go outside the marks
  return `${before}${core.split("\n").map((l) => (l ? mark + l + mark : l)).join("\n")}${after}`
}

/** Reads the editor's DOM back into Markdown. */
export function domToMarkdown(root: HTMLElement): string {
  const out: string[] = []
  const lines = (node: Node, prefix = "") => {
    const text = inlineMarkdown(node).replace(/\n$/, "") // the <br> that keeps an empty line open
    for (const l of text.split("\n")) out.push(prefix + (prefix ? l : l.replace(/^(#{1,3} |> |[-+] )/, "\\$1").replace(/^(\d+)\. /, "$1\\. ")))
  }
  for (const node of root.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) { if (node.textContent) lines(node); continue }
    if (!(node instanceof HTMLElement)) continue
    const tag = node.tagName
    if (tag === "UL" || tag === "OL") {
      let n = 0
      for (const li of node.querySelectorAll("li")) lines(li, tag === "OL" ? `${++n}. ` : node.dataset.checklist !== undefined ? `[${li.dataset.checked === "true" ? "x" : " "}] ` : "- ")
    } else if (/^H[1-6]$/.test(tag)) lines(node, "#".repeat(Math.min(3, +tag[1])) + " ")
    else if (tag === "BLOCKQUOTE") lines(node, "> ")
    else if (tag === "PRE") out.push("```", (node.innerText ?? "").replace(/\n$/, ""), "```")
    else lines(node)
  }
  return out.join("\n").replace(/^\n+$/, "")
}
