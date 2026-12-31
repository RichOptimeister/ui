"use client"

import { AttachmentField, type Attachment } from "./attachment-field"
import { CellValue } from "./cell-value"
import { CheckboxField } from "./checkbox-field"
import { DateField } from "./date-field"
import { DateTimeField } from "./date-time-field"
import { FieldInput } from "./field-input"
import { LinkField } from "./link-field"
import { PeopleField } from "./people-field"
import { RatingField } from "./rating-field"
import { RichTextField } from "./rich-text-field"
import { SelectField } from "./select-field"
import { Textarea } from "./textarea"
import { toDate, toDay, type FieldDef, type Person } from "../../lib/records"

// The right editor for any field type, on record pages, side panels, forms and add record windows. Formula, lookup and auto number are
// read-only, as in Airtable. For one known type, use that field's own component: this one brings them all in.
function FieldEditor({ field, value, onValueChange, people = [], linkable = [], onCreateLinked, onUpload, richText, plus, onOpenLinked }: {
  field: FieldDef
  value: unknown
  /** Gets the value in the same shape as in RecordData (see lib/records.ts). */
  onValueChange: (value: unknown) => void
  /** For people fields. */
  people?: Person[]
  /** For link fields: the names you can link to. */
  linkable?: string[]
  onCreateLinked?: (name: string) => void
  onOpenLinked?: (name: string) => void
  /** For attachment fields: upload the files, then give back what to store. */
  onUpload?: (files: File[]) => Promise<Attachment[]> | Attachment[]
  /** For long text: formatting (Markdown). */
  richText?: boolean
  /** Multi selects get the "+" button, as in Airtable's add record window. */
  plus?: boolean
}) {
  const label = { "aria-label": field.name }
  switch (field.type) {
    case "singleSelect": return <SelectField {...label} choices={field.choices ?? []} value={(value as string) ?? null} onValueChange={onValueChange} />
    case "multiSelect": return <SelectField {...label} multiple trigger={plus ? "plus" : "caret"} choices={field.choices ?? []} value={(value as string[]) ?? []} onValueChange={onValueChange} />
    case "date": return <DateField value={toDate(value)} onValueChange={(d) => onValueChange(d ? toDay(d) : null)} className="max-w-[202px]" />
    case "dateTime": return <DateTimeField value={toDate(value)} onValueChange={(d) => onValueChange(d ? d.toISOString() : null)} />
    case "checkbox": return <CheckboxField {...label} checked={!!value} onCheckedChange={onValueChange} />
    case "rating": return <RatingField boxed {...label} value={Number(value ?? 0)} onValueChange={(n) => onValueChange(n || null)} />
    case "people": {
      const one = !field.multiple
      const ids = ([] as Person[]).concat((value as Person | Person[]) ?? []).map((p) => p.id)
      return one
        ? <PeopleField {...label} people={people} value={ids[0] ?? null} onValueChange={(id) => onValueChange(people.find((p) => p.id === id) ?? null)} />
        : <PeopleField {...label} multiple people={people} value={ids} onValueChange={(v) => onValueChange(people.filter((p) => v.includes(p.id)))} />
    }
    case "link": return <LinkField variant="card" records={[...new Set([...linkable, ...((value as string[]) ?? [])])].map((n) => ({ id: n, name: n }))} value={(value as string[]) ?? []} onValueChange={onValueChange} onCreate={onCreateLinked} onOpen={onOpenLinked} />
    case "attachment": {
      const files = (value as Attachment[]) ?? []
      return <AttachmentField layout="cards" value={files} onAdd={onUpload && (async (f) => onValueChange([...files, ...(await onUpload(f))]))} onRemove={(id) => onValueChange(files.filter((a) => a.id !== id))} onRename={(id, name) => onValueChange(files.map((a) => (a.id === id ? { ...a, name } : a)))} onReorder={onValueChange} />
    }
    case "longText": return richText ? <RichTextField {...label} value={String(value ?? "")} onValueChange={(v) => onValueChange(v || null)} /> : <Textarea {...label} value={String(value ?? "")} onChange={(e) => onValueChange(e.target.value || null)} />
    case "formula": case "lookup": case "autoNumber": return <CellValue field={field} value={value} empty="–" wrap />
    default: return <FieldInput field={field} value={value} onValueChange={onValueChange} />
  }
}

export { FieldEditor }
