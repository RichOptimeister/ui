"use client"

import * as React from "react"
import { CellValue } from "./cell-value"
import { CardField, GalleryCard } from "./view-cards"
import type { AttachmentValue, FieldDef, RecordData } from "../../lib/records"
import { RecordMenu } from "./record-menu"
import { cn } from "../../lib/utils"

// Gallery page. MEASURED 31 Dec 2026: 24px around, cards at least 260px wide and 16px apart (4 across on a 1200px page).
function Gallery({
  records, titleField, coverField, cardFields = [], onOpen, recordMenu, className,
}: { records: RecordData[]; titleField: FieldDef; /** Attachment field with the pictures. */ coverField?: FieldDef; cardFields?: FieldDef[]; onOpen?: (id: string) => void; /** Right-click actions per record. */ recordMenu?: (record: RecordData) => Omit<React.ComponentProps<typeof RecordMenu>, "children">; className?: string }) {
  return (
    <div data-slot="gallery" className={cn("grid min-h-0 flex-1 auto-rows-max content-start gap-4 overflow-y-auto bg-canvas p-6", className)} style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(260px, 100%), 1fr))" }}>
      {records.map((r) => {
        const covers = coverField && ((r.fields[coverField.id] as AttachmentValue[] | undefined) ?? []).filter((a) => a.thumbnailUrl)
        return (
          <RecordMenu key={r.id} {...recordMenu?.(r)}>
          <GalleryCard
            title={String(r.fields[titleField.id] ?? "") || "Unnamed record"}
            cover={covers?.map((a) => <img key={a.id} src={a.thumbnailUrl} alt={a.name} />)}
            onClick={() => onOpen?.(r.id)}
            onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) onOpen?.(r.id) }}
          >
            {cardFields.map((f) => <CardField key={f.id} label={f.name} className="mt-4"><CellValue field={f} value={r.fields[f.id]} className={f.type === "percent" ? "mt-3" : undefined} /></CardField>)}
          </GalleryCard>
          </RecordMenu>
        )
      })}
    </div>
  )
}

export { Gallery }
