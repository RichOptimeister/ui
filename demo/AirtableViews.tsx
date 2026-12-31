import * as React from "react"
import { ArrowsDownUpIcon, FunnelSimpleIcon, ListIcon, TextTIcon, TrashIcon, DotsSixVerticalIcon, PlusIcon } from "@phosphor-icons/react"
import { SectionHeader } from "../src/components/ui/section-header"
import { Field, FieldLabel } from "../src/components/ui/field"
import { SelectField, type Choice } from "../src/components/ui/select-field"
import { LinkField, type LinkedRecord } from "../src/components/ui/link-field"
import { DateField } from "../src/components/ui/date-field"
import { CheckboxField } from "../src/components/ui/checkbox-field"
import { RatingField } from "../src/components/ui/rating-field"
import {
  Toolbar, ToolbarPopover, ToolbarButton, ToolbarPopoverContent, ToolbarPopoverTitle, ToolbarPopoverItem, FilterCondition,
} from "../src/components/ui/toolbar"
import { KanbanStack, KanbanCard, CardField, GalleryCard, CalendarEvent, CalendarDay, TimelineBar } from "../src/components/ui/view-cards"
import { ListHeader, ListRow, ListCell } from "../src/components/ui/list-row"
import { ChoicePill, StatusBadge } from "../src/components/ui/badge"
import { LinkChip } from "../src/components/ui/link-chip"
import { Button } from "../src/components/ui/button"

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-3"><SectionHeader>{title}</SectionHeader>{children}</section>
)

const tags: Choice[] = [
  { id: "w", name: "Wholesale", color: "blueLight2" }, { id: "p", name: "Priority", color: "redLight2" },
  { id: "e", name: "EU", color: "purpleLight2" }, { id: "r", name: "Retail", color: "greenLight2" },
  { id: "s", name: "Sample", color: "yellowLight2" },
]
const statuses: Choice[] = [
  { id: "todo", name: "To do", color: "grayLight2" }, { id: "doing", name: "In progress", color: "orangeLight2" },
  { id: "done", name: "Done", color: "greenBright" },
]
const clients: LinkedRecord[] = [
  { id: "a", name: "Acme Ltd", description: "London" }, { id: "n", name: "Northwind", description: "Leeds" },
  { id: "g", name: "Globex", description: "Bristol" }, { id: "i", name: "Initech", description: "Glasgow" },
]

export function AirtableViews() {
  const [multi, setMulti] = React.useState(["w", "p"])
  const [single, setSingle] = React.useState<string | null>("doing")
  const [links, setLinks] = React.useState(["a"])
  const [links2, setLinks2] = React.useState(["n", "g"])
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 8))
  const [chk, setChk] = React.useState(true)
  const [rating, setRating] = React.useState(3)
  const [sel, setSel] = React.useState<number[]>([2])
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1 border-t border-hairline pt-8">
        <h2 className="text-page-heading">Airtable fields and views</h2>
        <p className="text-subtitle text-ink-muted">Field editors, pickers, toolbar popovers and view cards from the measured specs.</p>
      </header>

      <Section title="Field editors">
        <div className="grid grid-cols-2 gap-4">
          <Field><FieldLabel>Tags (multi select)</FieldLabel><SelectField multiple choices={tags} value={multi} onValueChange={setMulti} placeholder="Select options" /></Field>
          <Field><FieldLabel>Stage (single select)</FieldLabel><SelectField choices={statuses} value={single} onValueChange={setSingle} placeholder="Select an option" /></Field>
          <Field><FieldLabel>Client (link, pill form)</FieldLabel><LinkField records={clients} value={links} onValueChange={setLinks} onCreate={() => {}} /></Field>
          <Field><FieldLabel>Due date</FieldLabel><DateField value={date} onValueChange={setDate} /></Field>
          <Field><FieldLabel>Approved</FieldLabel><CheckboxField checked={chk} onCheckedChange={setChk} /></Field>
          <Field><FieldLabel>Quality</FieldLabel><RatingField value={rating} onValueChange={setRating} /></Field>
          <Field><FieldLabel>Related clients (link, card form)</FieldLabel><LinkField variant="card" records={clients} value={links2} onValueChange={setLinks2} /></Field>
        </div>
      </Section>

      <Section title="View toolbar">
        <Toolbar>
          <ToolbarPopover>
            <ToolbarButton icon={<ListIcon />}>Group</ToolbarButton>
            <ToolbarPopoverContent>
              <ToolbarPopoverTitle>Group by</ToolbarPopoverTitle>
              <div className="mt-1 flex flex-col">
                <ToolbarPopoverItem><TextTIcon />Name</ToolbarPopoverItem>
                <ToolbarPopoverItem><ListIcon />Status</ToolbarPopoverItem>
                <ToolbarPopoverItem><ListIcon />Client</ToolbarPopoverItem>
              </div>
            </ToolbarPopoverContent>
          </ToolbarPopover>
          <ToolbarPopover defaultOpen={new URLSearchParams(location.search).get("open") === "filter"}>
            <ToolbarButton icon={<FunnelSimpleIcon />} count={1}>Filter</ToolbarButton>
            <ToolbarPopoverContent size="filter-wide">
              <ToolbarPopoverTitle>Filter</ToolbarPopoverTitle>
              <div className="mt-3 flex items-center gap-2">
                <span className="w-12 text-body">Where</span>
                <FilterCondition className="flex-1">
                  <span className="w-36">Status</span>
                  <span className="w-28">is</span>
                  <span className="flex-1"><ChoicePill color="orangeLight2">In progress</ChoicePill></span>
                  <button aria-label="Delete condition" className="text-ink-muted hover:text-ink"><TrashIcon className="size-4" /></button>
                  <span className="text-ink-muted"><DotsSixVerticalIcon className="size-4" /></span>
                </FilterCondition>
              </div>
              <Button variant="link" className="mt-3"><PlusIcon />Add condition</Button>
            </ToolbarPopoverContent>
          </ToolbarPopover>
          <ToolbarPopover>
            <ToolbarButton icon={<ArrowsDownUpIcon />}>Sort</ToolbarButton>
            <ToolbarPopoverContent><ToolbarPopoverTitle>Sort by</ToolbarPopoverTitle><ToolbarPopoverItem className="mt-1">Name</ToolbarPopoverItem></ToolbarPopoverContent>
          </ToolbarPopover>
        </Toolbar>
        <div>
          <ListHeader><ListCell>Name</ListCell><ListCell>Client</ListCell><ListCell>Status</ListCell></ListHeader>
          {["PO-1042", "PO-1043", "PO-1044"].map((n, i) => (
            <ListRow key={n} index={i + 1} selected={sel.includes(i + 1)} onSelectedChange={(v) => setSel(v ? [...sel, i + 1] : sel.filter((x) => x !== i + 1))}>
              <ListCell>{n}</ListCell>
              <ListCell><LinkChip>{clients[i].name}</LinkChip></ListCell>
              <ListCell><StatusBadge status={(["partial", "ready", "shipped"] as const)[i]} /></ListCell>
            </ListRow>
          ))}
        </div>
      </Section>

      <Section title="Kanban, gallery">
        <div className="flex gap-3 overflow-x-auto pb-2">
          <KanbanStack title="In progress" count={2} color="orangeLight2">
            <KanbanCard title="PO-1042"><CardField label="Client"><LinkChip>Acme Ltd</LinkChip></CardField><CardField label="Status"><StatusBadge status="partial" /></CardField></KanbanCard>
            <KanbanCard title="PO-1045"><CardField label="Client"><LinkChip>Initech</LinkChip></CardField><CardField label="Total">£940</CardField></KanbanCard>
          </KanbanStack>
          <KanbanStack title="Done" count={1} color="greenLight2">
            <KanbanCard title="PO-1044"><CardField label="Client"><LinkChip>Globex</LinkChip></CardField><CardField label="Status"><StatusBadge status="shipped" /></CardField></KanbanCard>
          </KanbanStack>
          <GalleryCard title="Warehouse A" cover={<div className="grid h-full place-content-center text-ink-muted">Cover image</div>}>
            <CardField label="City">London</CardField><CardField label="Capacity">1,200 pallets</CardField>
          </GalleryCard>
        </div>
      </Section>

      <Section title="Calendar, timeline">
        <div className="grid grid-cols-4 overflow-hidden rounded-control shadow-field">
          <CalendarDay day={7}><CalendarEvent color="blueLight2">PO-1042 ships</CalendarEvent></CalendarDay>
          <CalendarDay day={8} today><CalendarEvent color="redLight2">Audit</CalendarEvent><CalendarEvent color="greenLight2">Delivery</CalendarEvent></CalendarDay>
          <CalendarDay day={9}><CalendarEvent color="yellowLight2">Stock count</CalendarEvent></CalendarDay>
          <CalendarDay day={10} weekend />
        </div>
        <div className="relative flex h-24 flex-col gap-2 rounded-control bg-canvas p-3 shadow-field">
          <TimelineBar color="blueLight2" style={{ width: "45%" }}>Phase 1: sourcing</TimelineBar>
          <TimelineBar color="purpleLight2" style={{ width: "40%", marginLeft: "35%" }}>Phase 2: production</TimelineBar>
        </div>
      </Section>
    </div>
  )
}
