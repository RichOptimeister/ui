import type { ChoiceColor } from "./choice-colors"

// The small record model shared by the page views (grid, kanban, calendar...), the cell renderer and the filter, sort and
// group builders. Plain data, so records from Airtable, a REST API or a JSON file all fit.

export type FieldType =
  | "text" | "longText" | "email" | "url" | "phone" | "barcode"
  | "number" | "currency" | "percent" | "rating" | "duration" | "autoNumber"
  | "singleSelect" | "multiSelect" | "link" | "people" | "attachment"
  | "date" | "dateTime" | "checkbox" | "formula" | "lookup"

export type FieldChoice = { id: string; name: string; color: ChoiceColor }

export type FieldDef = {
  id: string
  name: string
  type: FieldType
  /** For singleSelect and multiSelect. */
  choices?: FieldChoice[]
  /** For currency. Default "$". */
  symbol?: string
  /** Decimals for number, currency and percent. */
  precision?: number
  /** People fields that hold several people. */
  multiple?: boolean
}

export type Person = { id: string; name: string; email?: string; avatarUrl?: string }
export type AttachmentValue = { id: string; name: string; url: string; thumbnailUrl?: string }

/**
 * Values per type: text-like = string; number-like = number (percent 0.42 = 42%, duration in seconds); singleSelect = choice id;
 * multiSelect = choice ids; link, lookup = names; people = Person or Person[]; attachment = AttachmentValue[];
 * date, dateTime = "2027-01-21" or an ISO string; checkbox = boolean.
 */
export type RecordData = { id: string; fields: Record<string, unknown> }

export function isEmptyValue(v: unknown): boolean {
  return v === undefined || v === null || v === "" || v === false || (Array.isArray(v) && v.length === 0)
}

const numeric = new Set<FieldType>(["number", "currency", "percent", "rating", "duration", "autoNumber"])
const listed = new Set<FieldType>(["multiSelect", "link", "lookup", "attachment"])

/** "2027-01-21" as a local day, so a time zone never shifts it. */
export function toDate(v: unknown): Date | undefined {
  if (v instanceof Date) return v
  if (typeof v !== "string" || !v) return undefined
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v)
  return isNaN(+d) ? undefined : d
}

export function toDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

/** Whole days from a to b, safe across clock changes. */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5)
}

export function formatNumber(field: Pick<FieldDef, "type" | "symbol" | "precision">, n: number): string {
  const p = field.precision ?? 0
  const s = (v: number) => Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: p, maximumFractionDigits: p })
  const sign = n < 0 ? "-" : ""
  if (field.type === "percent") return `${sign}${s(n * 100)}%`
  if (field.type === "currency") return `${sign}${field.symbol ?? "$"}${s(n)}`
  if (field.type === "duration") {
    const m = Math.round(Math.abs(n) / 60)
    return `${sign}${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`
  }
  return field.type === "autoNumber" || field.type === "rating" ? String(n) : `${sign}${s(n)}`
}

/** Reads what someone typed in a number-like field. Undefined = not a number. 42% gives 0.42 and 1:30 gives 5400 seconds. */
export function parseNumber(type: FieldType, text: string): number | undefined {
  const t = text.trim()
  if (type === "duration") {
    const m = t.match(/^(-)?(\d+)(?::([0-5]?\d))?$/)
    return m ? (m[1] ? -1 : 1) * (+m[2] * 60 + +(m[3] ?? 0)) * 60 : undefined
  }
  const s = t.replace(/[^\d.,-]/g, "").replace(/,/g, "")
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return undefined
  return type === "percent" ? Number((Number(s) / 100).toFixed(10)) : Number(s)
}

/** 21/1/2027, or with the time: 21/1/2027 9:40am. */
export function formatDay(v: unknown, withTime = false): string {
  const d = toDate(v)
  if (!d) return ""
  const day = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
  if (!withTime) return day
  return `${day} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}${d.getHours() < 12 ? "am" : "pm"}`
}

/** The value as plain text: for search, text filters and labels. */
export function valueText(field: FieldDef, v: unknown): string {
  if (isEmptyValue(v)) return ""
  if (field.type === "singleSelect") return field.choices?.find((c) => c.id === v)?.name ?? String(v)
  if (field.type === "multiSelect") return (v as string[]).map((id) => field.choices?.find((c) => c.id === id)?.name ?? id).join(", ")
  if (field.type === "people") return ([] as Person[]).concat(v as Person | Person[]).map((p) => p.name).join(", ")
  if (field.type === "attachment") return (v as AttachmentValue[]).map((a) => a.name).join(", ")
  if (field.type === "date" || field.type === "dateTime") return formatDay(v, field.type === "dateTime")
  if (typeof v === "number") return formatNumber(field, v)
  return Array.isArray(v) ? v.join(", ") : String(v)
}

// ---------- Filter ----------
export type FilterCondition = { id: string; fieldId: string; operator: string; value?: unknown }
export type FilterGroup = { id: string; conjunction: "and" | "or"; filters: FilterNode[] }
export type FilterNode = FilterCondition | FilterGroup
export const isFilterGroup = (n: FilterNode): n is FilterGroup => "filters" in n

const textOps = ["contains", "does not contain", "is", "is not", "is empty", "is not empty"]
const numberOps = ["=", "≠", "<", ">", "≤", "≥", "is empty", "is not empty"]

/** Operators per field type, in Airtable's order. The first one is the default. */
export function operatorsFor(type: FieldType): string[] {
  if (type === "singleSelect") return ["is", "is not", "is any of", "is none of", "is empty", "is not empty"]
  if (type === "multiSelect") return ["has any of", "has all of", "is exactly", "has none of", "is empty", "is not empty"]
  if (type === "date" || type === "dateTime") return ["is", "is before", "is after", "is on or before", "is on or after", "is not", "is empty", "is not empty"]
  if (type === "checkbox") return ["is"]
  if (type === "attachment") return ["is empty", "is not empty"]
  return numeric.has(type) ? numberOps : textOps
}

export const operatorTakesValue = (op: string) => op !== "is empty" && op !== "is not empty"

/** A condition without a value yet doesn't filter anything, as in Airtable. */
function matchesCondition(c: FilterCondition, field: FieldDef, v: unknown): boolean {
  if (c.operator === "is empty") return isEmptyValue(v)
  if (c.operator === "is not empty") return !isEmptyValue(v)
  if (field.type === "checkbox") return !!v === !!c.value
  if (isEmptyValue(c.value)) return true
  if (field.type === "singleSelect") {
    if (c.operator === "is") return v === c.value
    if (c.operator === "is not") return v !== c.value
    const hit = (c.value as string[]).includes(v as string)
    return c.operator === "is any of" ? hit : !hit
  }
  if (field.type === "multiSelect") {
    const have = (v as string[] | undefined) ?? [], want = c.value as string[]
    if (c.operator === "has all of") return want.every((x) => have.includes(x))
    if (c.operator === "is exactly") return want.length === have.length && want.every((x) => have.includes(x))
    const any = want.some((x) => have.includes(x))
    return c.operator === "has none of" ? !any : any
  }
  if (field.type === "date" || field.type === "dateTime") {
    const a = toDate(v), b = toDate(c.value)
    if (!a || !b) return c.operator === "is not"
    const d = daysBetween(b, a)
    return { "is": d === 0, "is not": d !== 0, "is before": d < 0, "is after": d > 0, "is on or before": d <= 0, "is on or after": d >= 0 }[c.operator] ?? true
  }
  if (numeric.has(field.type)) {
    const b = Number(c.value) / (field.type === "percent" ? 100 : 1)
    if (isNaN(b)) return true
    if (isEmptyValue(v)) return c.operator === "≠"
    const a = Number(v)
    return { "=": a === b, "≠": a !== b, "<": a < b, ">": a > b, "≤": a <= b, "≥": a >= b }[c.operator] ?? true
  }
  const a = valueText(field, v).toLowerCase(), b = String(c.value).toLowerCase()
  return { "contains": a.includes(b), "does not contain": !a.includes(b), "is": a === b, "is not": a !== b }[c.operator] ?? true
}

export function matchesFilter(record: RecordData, node: FilterNode, fields: FieldDef[]): boolean {
  if (isFilterGroup(node)) {
    if (!node.filters.length) return true
    const test = (n: FilterNode) => matchesFilter(record, n, fields)
    return node.conjunction === "or" ? node.filters.some(test) : node.filters.every(test)
  }
  const field = fields.find((f) => f.id === node.fieldId)
  return !field || matchesCondition(node, field, record.fields[field.id])
}

export function countConditions(node: FilterNode): number {
  return isFilterGroup(node) ? node.filters.reduce((n, f) => n + countConditions(f), 0) : 1
}

// ---------- Sort and group ----------
export type SortRule = { fieldId: string; descending: boolean }
export type GroupRule = SortRule & { showEmpty?: boolean }

/** The two order labels of a field type: "1 → 9" and "9 → 1". */
export function orderLabels(type: FieldType): [string, string] {
  if (type === "singleSelect" || type === "multiSelect") return ["First → Last", "Last → First"]
  if (type === "checkbox") return ["☐ → ☑", "☑ → ☐"]
  return numeric.has(type) || type === "date" || type === "dateTime" ? ["1 → 9", "9 → 1"] : ["A → Z", "Z → A"]
}

function sortKey(field: FieldDef, v: unknown): number | string | null {
  if (field.type === "checkbox") return v ? 1 : 0
  if (isEmptyValue(v)) return null
  if (field.type === "singleSelect") return field.choices?.findIndex((c) => c.id === v) ?? 0
  if (field.type === "multiSelect") return Math.min(...(v as string[]).map((id) => field.choices?.findIndex((c) => c.id === id) ?? 0))
  if (field.type === "date" || field.type === "dateTime") return +(toDate(v) ?? 0)
  return typeof v === "number" ? v : listed.has(field.type) ? valueText(field, v).toLowerCase() : String(valueText(field, v)).toLowerCase()
}

/** Empty values come first when ascending, as in Airtable. */
export function sortRecords(records: RecordData[], rules: SortRule[], fields: FieldDef[]): RecordData[] {
  const defs = rules.flatMap((r) => { const field = fields.find((f) => f.id === r.fieldId); return field ? [{ field, sign: r.descending ? -1 : 1 }] : [] })
  if (!defs.length) return records
  return [...records].sort((a, b) => {
    for (const { field, sign } of defs) {
      const x = sortKey(field, a.fields[field.id]), y = sortKey(field, b.fields[field.id])
      if (x === y) continue
      if (x === null) return -sign
      if (y === null) return sign
      return (typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y)) * sign
    }
    return 0
  })
}

export type RecordGroup = { key: string; value: unknown; records: RecordData[] }

export function groupRecords(records: RecordData[], rule: GroupRule, fields: FieldDef[]): RecordGroup[] {
  const field = fields.find((f) => f.id === rule.fieldId)
  if (!field) return [{ key: "all", value: undefined, records }]
  const groups = new Map<string, RecordGroup>()
  if (rule.showEmpty && field.type === "singleSelect") for (const c of field.choices ?? []) groups.set(c.id, { key: c.id, value: c.id, records: [] })
  for (const r of records) {
    const v = r.fields[field.id]
    const key = isEmptyValue(v) ? "" : typeof v === "object" ? JSON.stringify(v) : String(v)
    if (!groups.has(key)) groups.set(key, { key, value: key === "" ? undefined : v, records: [] })
    groups.get(key)!.records.push(r)
  }
  const order = sortRecords([...groups.values()].map((g) => ({ id: g.key, fields: { [field.id]: g.value } })), [rule], fields)
  return order.map((o) => groups.get(o.id)!)
}
