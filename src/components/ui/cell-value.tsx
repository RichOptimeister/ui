"use client"

import * as React from "react"
import { CheckIcon, PaperclipIcon } from "@phosphor-icons/react"
import { ChoicePill } from "./badge"
import { LinkChip } from "./link-chip"
import { PersonChip } from "./people-field"
import { Progress } from "./progress"
import { RatingField } from "./rating-field"
import { formatDay, formatNumber, isEmptyValue, type AttachmentValue, type FieldDef, type Person } from "../../lib/records"
import { cn } from "../../lib/utils"

// A field's value, read-only, the way Airtable draws it in grids, cards and record pages. MEASURED 31 Dec 2026: select pills 22px,
// percent as a 12px green bar, 14px stars, links blue and underlined, linked records as chips, files as small thumbnails.
// Pass the field, its value, and Airtable's look follows from the type. Empty shows nothing, or `empty` ("–" on record pages).
function CellValue({
  field, value, size = 13, bar = true, empty = null, wrap, className,
}: {
  field: FieldDef
  value: unknown
  /** Font size of plain text. Group headers use 15. */
  size?: 13 | 15
  /** Percent as a bar (Airtable's default for a progress field) or as "42%". */
  bar?: boolean
  empty?: React.ReactNode
  /** Let pills wrap and text run over several lines. */
  wrap?: boolean
  className?: string
}) {
  const row = cn("flex min-w-0 items-center gap-1", wrap ? "flex-wrap" : "overflow-hidden *:shrink-0", className)
  if (field.type === "checkbox") {
    return value ? <CheckIcon aria-label="Checked" className={cn("size-4 text-choice-green-bright", className)} weight="bold" /> : <span className="sr-only">Unchecked</span>
  }
  if (isEmptyValue(value)) return <>{empty}</>
  const pill = (id: string) => {
    const c = field.choices?.find((x) => x.id === id)
    return <ChoicePill key={id} color={c?.color} className={size === 15 ? "text-[15px] leading-[21px]" : undefined}>{c?.name ?? id}</ChoicePill>
  }
  const text = cn("min-w-0", wrap ? "whitespace-pre-line break-words" : "truncate", size === 15 && "text-[15px]", className)
  switch (field.type) {
    case "singleSelect": return <span className={row}>{pill(value as string)}</span>
    case "multiSelect": return <span className={row}>{(value as string[]).map(pill)}</span>
    case "link": return <span className={row}>{(value as string[]).map((n) => <LinkChip key={n} variant="field">{n}</LinkChip>)}</span>
    case "people": return <span className={row}>{([] as Person[]).concat(value as Person | Person[]).map((p) => <PersonChip key={p.id} person={p} />)}</span>
    case "attachment":
      return (
        <span className={row}>
          {(value as AttachmentValue[]).map((a) => a.thumbnailUrl
            ? <img key={a.id} src={a.thumbnailUrl} alt={a.name} className="h-6 max-w-16 rounded-chip border border-hairline object-cover" />
            : <span key={a.id} title={a.name} className="grid h-6 w-7 place-content-center rounded-chip border border-hairline"><PaperclipIcon className="size-3.5 text-ink-muted" /></span>)}
        </span>
      )
    case "percent":
      if (bar) return <Progress aria-label={field.name} value={Math.max(0, Math.min(100, Number(value) * 100))} className={className} />
      return <span className={cn(text, "tabular-nums")}>{formatNumber(field, Number(value))}</span>
    case "rating": return <RatingField readOnly hideEmpty size={14} aria-label={field.name} value={Number(value)} className={className} />
    case "date": case "dateTime": return <span className={text}>{formatDay(value, field.type === "dateTime")}</span>
    case "lookup":
      if (field.choices) return <span className={row}>{([] as string[]).concat(value as string | string[]).map(pill)}</span>
      return <span className={text}>{Array.isArray(value) ? value.join(", ") : String(value)}</span>
    case "email": case "url": {
      const v = String(value)
      const href = field.type === "email" ? `mailto:${v}` : /^https?:\/\//i.test(v) ? v : `https://${v}`
      return <a href={href} target={field.type === "url" ? "_blank" : undefined} rel="noreferrer" onClick={(e) => e.stopPropagation()} className={cn(text, "text-focus underline outline-none focus-visible:shadow-focus")}>{v}</a>
    }
    default:
      if (typeof value === "number") return <span className={cn(text, "tabular-nums")}>{formatNumber(field, value)}</span>
      return <span className={text}>{Array.isArray(value) ? value.join(", ") : String(value)}</span>
  }
}

export { CellValue }
