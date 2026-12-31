import type { ChoiceColor } from "./choice-colors"
import type { AttachmentValue, FieldDef, FieldType, Person, RecordData } from "./records"

// Connects this library's views to real Airtable records inside a custom element (Interface Extension). toFieldDef and toRecordData
// turn Airtable's fields and records into FieldDef and RecordData; toCellValue turns an edit back for updateRecordAsync:
//   const fields = table.fields.map(toFieldDef)
//   const records = useRecords(table).map((r) => toRecordData(r, table.fields))
//   onCellChange={(id, fieldId, value) => table.updateRecordAsync(id, { [fieldId]: toCellValue(fields.find((f) => f.id === fieldId)!, value) })}
// The types below describe only what is used, so this file doesn't need @airtable/blocks installed.

type AirtableField = { id: string; name: string; type: string; options?: unknown }
type AirtableRecord = { id: string; getCellValue: (fieldId: string) => unknown }
type Options = { choices?: { id: string; name: string; color?: string }[]; precision?: number; symbol?: string; result?: { type: string; options?: Options } | null }

const types: Record<string, FieldType> = {
  singleLineText: "text", multilineText: "longText", richText: "longText", email: "email", url: "url", phoneNumber: "phone", barcode: "barcode",
  number: "number", currency: "currency", percent: "percent", rating: "rating", duration: "duration", autoNumber: "autoNumber", count: "formula",
  singleSelect: "singleSelect", multipleSelects: "multiSelect", multipleRecordLinks: "link", singleCollaborator: "people", multipleCollaborators: "people",
  multipleAttachments: "attachment", date: "date", dateTime: "dateTime", checkbox: "checkbox", formula: "formula", rollup: "formula", multipleLookupValues: "lookup",
}

export function toFieldDef(field: AirtableField): FieldDef {
  const o = (field.options ?? {}) as Options, from = o.result?.options ?? o
  return {
    id: field.id, name: field.name, type: types[field.type] ?? "formula", // created time, created by and the like are read-only too
    choices: from.choices?.map((c) => ({ id: c.id, name: c.name, color: (c.color ?? "grayLight2") as ChoiceColor })),
    symbol: from.symbol, precision: from.precision, multiple: field.type === "multipleCollaborators",
  }
}

type Cell = { id?: string; name?: string; email?: string; profilePicUrl?: string; text?: string; url?: string; filename?: string; value?: unknown; thumbnails?: { large?: { url: string } } }
const person = (c: Cell): Person => ({ id: c.id ?? "", name: c.name ?? c.email ?? "", email: c.email, avatarUrl: c.profilePicUrl })
const plain = (v: unknown): unknown => {
  if (v === null || typeof v !== "object") return v
  const c = v as Cell
  return "value" in c ? plain(c.value) : c.name ?? c.text ?? c.filename ?? c.email ?? ""
}

function fromCell(type: FieldType, v: unknown): unknown {
  if (v === null || v === undefined) return null
  const list = (Array.isArray(v) ? v : [v]) as Cell[]
  switch (type) {
    case "singleSelect": return (v as Cell).id ?? null
    case "multiSelect": return list.map((c) => c.id)
    case "link": return list.map((c) => c.name ?? "")
    case "people": return Array.isArray(v) ? list.map(person) : person(v as Cell)
    case "attachment": return list.map((c): AttachmentValue => ({ id: c.id ?? "", name: c.filename ?? "", url: c.url ?? "", thumbnailUrl: c.thumbnails?.large?.url }))
    case "lookup": return list.map((c) => String(plain(c) ?? ""))
    default: return Array.isArray(v) ? v.map(plain).join(", ") : plain(v)
  }
}

export function toRecordData(record: AirtableRecord, fields: AirtableField[]): RecordData {
  return { id: record.id, fields: Object.fromEntries(fields.map((f) => [f.id, fromCell(types[f.type] ?? "formula", record.getCellValue(f.id))])) }
}

/** An edited value in the shape Airtable saves. Links and attachments need record ids or uploads: save those yourself. */
export function toCellValue(field: FieldDef, value: unknown): unknown {
  if (value === null || value === undefined || value === "") return null
  if (field.type === "singleSelect") return { id: value }
  if (field.type === "multiSelect") return (value as string[]).map((id) => ({ id }))
  if (field.type === "people") return Array.isArray(value) ? (value as Person[]).map(({ id }) => ({ id })) : { id: (value as Person).id }
  if (field.type === "barcode") return { text: value }
  return value
}
