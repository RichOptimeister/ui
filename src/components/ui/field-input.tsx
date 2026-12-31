"use client"

import * as React from "react"
import { Input } from "./input"
import { formatNumber, parseNumber, type FieldDef } from "../../lib/records"
import { cn } from "../../lib/utils"

// One-line editor that fits the field type: text, email, url, phone, barcode, number, currency, percent, duration.
// MEASURED 31 Dec 2026: always the normal 32px input. Email and url show blue and underlined; a click on the text opens the link, a click
// next to it edits. Numbers show formatted (€18,720, 42%, 12:30) and go back to the saved value when the text can't be read.
const numbers = new Set(["number", "currency", "percent", "duration", "rating", "autoNumber"])
const inputMode = { email: "email", url: "url", phone: "tel", number: "decimal", currency: "decimal", percent: "decimal", rating: "numeric", barcode: "text" } as Record<string, React.HTMLAttributes<HTMLElement>["inputMode"]>

function FieldInput({ field, value, onValueChange, className, ...props }: Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "type"> & {
  field: Pick<FieldDef, "type" | "symbol" | "precision"> & { name?: string }
  value: unknown
  /** Called when you leave the field or press Enter: a string, a number (seconds for a duration, 0.42 for 42%), or null when emptied. */
  onValueChange: (value: string | number | null) => void
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const isNumber = numbers.has(field.type)
  const saved = value === null || value === undefined ? "" : isNumber && typeof value === "number" ? formatNumber(field, value) : String(value)
  const commit = () => {
    if (draft === null) return
    const text = draft.trim()
    const next = text === "" ? null : isNumber ? parseNumber(field.type, text) : text
    setDraft(null)
    if (next !== undefined && next !== (value ?? null)) onValueChange(next)
  }
  const href = draft !== null || !saved ? null : field.type === "email" ? `mailto:${saved}` : field.type === "url" ? (/^https?:\/\//i.test(saved) ? saved : /^[a-z][\w+.-]*:(?!\d)/i.test(saved) ? null : `https://${saved}`) : null
  const input = (
    <Input
      aria-label={field.name} inputMode={inputMode[field.type]} {...props}
      value={draft ?? saved}
      onFocus={(e) => { setDraft(saved); props.onFocus?.(e) }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => { commit(); props.onBlur?.(e) }}
      onKeyDown={(e) => { if (e.key === "Enter") { commit(); e.currentTarget.blur() } if (e.key === "Escape" && draft !== saved) { e.stopPropagation(); setDraft(saved) } props.onKeyDown?.(e) }}
      className={cn(href && "text-transparent", className)}
    />
  )
  if (field.type !== "email" && field.type !== "url") return input
  return <div className="relative">{input}{href && <a href={href} target={field.type === "url" ? "_blank" : undefined} rel="noreferrer" className="absolute top-1.5 left-2 max-w-[calc(100%-16px)] truncate rounded-xs text-body text-focus underline outline-none focus-visible:shadow-focus">{saved}</a>}</div>
}

export { FieldInput }
