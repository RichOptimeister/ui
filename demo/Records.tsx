import * as React from "react"
import { PlusIcon } from "@phosphor-icons/react"
import { AttachmentField, AttachmentThumbs, FileButton, type Attachment } from "../src/components/ui/attachment-field"
import { ChoicePill } from "../src/components/ui/badge"
import { Button } from "../src/components/ui/button"
import { Checkbox } from "../src/components/ui/checkbox"
import { ChipList } from "../src/components/ui/chip-list"
import {
  CellChips, CellEmpty, DataList, DataListCell, DataListRepeatHeader, DataListRow, DataListSelectCell, DataListTitleCell, type DataListColumn,
} from "../src/components/ui/data-list"
import { DueDate } from "../src/components/ui/due-date"
import { ExpandingSearch } from "../src/components/ui/expanding-search"
import { Field, FieldLabel } from "../src/components/ui/field"
import { FilterSelect } from "../src/components/ui/filter-select"
import { FormDialog } from "../src/components/ui/form-dialog"
import { InlineTitle, LongTextField } from "../src/components/ui/inline-edit"
import { Input } from "../src/components/ui/input"
import { ListPage, ListPageBody, ListPageCount, ListPageEmpty, ListPageTabs, ListPageToolbar } from "../src/components/ui/list-page"
import { IssueMarker, IssueNote, Notice } from "../src/components/ui/notice"
import { NumberTile } from "../src/components/ui/number-tile"
import { OptionCard, OptionCards } from "../src/components/ui/option-cards"
import { PageStack, usePageStack } from "../src/components/ui/page-stack"
import { ProgressBar, ProgressBarLegend } from "../src/components/ui/progress-bar"
import { RecordPage, RecordPageField, RecordPageFields, RecordPageSection } from "../src/components/ui/record-page"
import { RecordSheet, RecordSheetField, RecordSheetSection, recordNav } from "../src/components/ui/record-sheet"
import { SectionHeader } from "../src/components/ui/section-header"
import { SelectBar } from "../src/components/ui/select-bar"
import { type Choice } from "../src/components/ui/select-field"
import { Steps } from "../src/components/ui/steps"
import { type ChoiceColor } from "../src/lib/choice-colors"

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-3"><SectionHeader>{title}</SectionHeader>{children}</section>
)
const Frame = ({ children }: { children: React.ReactNode }) => <div className="h-[460px] overflow-hidden rounded-control shadow-field">{children}</div>

const today = new Date(2026, 11, 30)
const statuses: Choice[] = [
  { id: "planned", name: "Planned", color: "grayLight2" }, { id: "active", name: "In progress", color: "yellowLight2" },
  { id: "done", name: "Complete", color: "greenLight2" },
]
type Task = { id: string; name: string; status: "done" | "review" | "doing" | "todo"; due?: Date; issue?: string }
type Project = { id: string; name: string; client: string; status: string; owner: string; due?: Date; tasks: Task[] }
const bands: { key: Task["status"]; label: string; color: ChoiceColor }[] = [
  { key: "done", label: "Done", color: "greenLight1" }, { key: "review", label: "In review", color: "blueLight1" },
  { key: "doing", label: "In progress", color: "yellowLight1" }, { key: "todo", label: "To do", color: "grayLight1" },
]
const make = (project: string, list: [string, Task["status"], number?, string?][]): Task[] =>
  list.map(([name, status, d, issue], i) => ({ id: `${project}-${i + 1}`, name, status, due: d ? new Date(2026, 11, d) : undefined, issue }))
const initial: Project[] = [
  { id: "PRJ-101", name: "Website refresh", client: "Acme Ltd", status: "active", owner: "Design", due: new Date(2026, 11, 27), tasks: make("T101", [["Homepage layout", "done", 12], ["Copy review", "review", 27, "Two pages are missing alt text."], ["Launch checklist", "todo", 31]]) },
  { id: "PRJ-102", name: "Warehouse move", client: "Globex", status: "active", owner: "Operations", due: new Date(2027, 0, 14), tasks: make("T102", [["Floor plan", "done", 8], ["Racking quote", "doing", 30]]) },
  { id: "PRJ-103", name: "Annual report", client: "Initech", status: "planned", owner: "Finance", tasks: make("T103", [["Outline", "todo"], ["Collect figures", "todo"]]) },
  { id: "PRJ-104", name: "Trade show", client: "Acme Ltd", status: "done", owner: "Marketing", due: new Date(2026, 10, 20), tasks: make("T104", [["Book stand", "done", 1], ["Print banners", "done", 5]]) },
  { id: "PRJ-105", name: "Customer survey", client: "Northwind", status: "planned", owner: "Research", due: new Date(2027, 1, 2), tasks: [] },
]
const segments = (tasks: Task[]) => bands.map((b) => ({ label: b.label, color: b.color, value: tasks.filter((t) => t.status === b.key).length }))
const pct = (tasks: Task[]) => (tasks.length ? Math.round((tasks.filter((t) => t.status === "done").length / tasks.length) * 100) : 0)
const Status = ({ id }: { id: string }) => { const s = statuses.find((x) => x.id === id)!; return <ChoicePill color={s.color}>{s.name}</ChoicePill> }
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

const columns: DataListColumn[] = [
  { id: "name", label: "Project", track: "minmax(220px,1.4fr)", inset: 24 }, { id: "client", label: "Client", track: "120px" },
  { id: "status", label: "Status", track: "120px" }, { id: "due", label: "Due date", track: "200px" }, { id: "progress", label: "Progress", track: "minmax(140px,1fr)" },
]
const taskColumns: DataListColumn[] = [
  { id: "task", label: "Task", track: "minmax(160px,1fr)" }, { id: "state", label: "Status", track: "120px" }, { id: "due", label: "Due date", track: "200px" },
]
const groupColumns: DataListColumn[] = [
  { id: "name", label: "Project", track: "240px" }, { id: "client", label: "Client", track: "200px" }, { id: "owner", label: "Team", track: "200px" },
  { id: "due", label: "Due date", track: "240px" }, { id: "tasks", label: "Tasks", track: "120px" }, { id: "progress", label: "Progress", track: "240px" },
]

const swatch = (a: string, b: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 50"><rect width="70" height="50" fill="${a}"/><path d="M0 50L25 20l15 15 10-8 20 23z" fill="${b}"/></svg>`)}`
const photos: Attachment[] = [
  { id: "1", name: "floor-plan.png", url: swatch("#d1e2ff", "#4787cd"), thumbnailUrl: swatch("#d1e2ff", "#4787cd") },
  { id: "2", name: "site-visit.png", url: swatch("#cff5d1", "#6ec764"), thumbnailUrl: swatch("#cff5d1", "#6ec764") },
  { id: "3", name: "quote.pdf", url: "#" },
]

type Page = { type: "project" | "client"; id: string }

function ProjectsPage() {
  const [projects, setProjects] = React.useState(initial)
  const [tab, setTab] = React.useState<"open" | "complete" | "all">("open")
  const [clients, setClients] = React.useState<string[]>([])
  const [search, setSearch] = React.useState("")
  const [ticked, setTicked] = React.useState<string[]>(["PRJ-102"])
  const [expanded, setExpanded] = React.useState<string[]>(["PRJ-101"])
  const stack = usePageStack<Page>((p) => `${p.type}:${p.id}`)
  const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  const inTab = projects.filter((p) => tab === "all" || (p.status === "done") === (tab === "complete"))
  const shown = inTab.filter((p) => (!clients.length || clients.includes(p.client)) && `${p.id} ${p.name}`.toLowerCase().includes(search.trim().toLowerCase()))
  const patch = (id: string, change: Partial<Project>) => setProjects((all) => all.map((p) => (p.id === id ? { ...p, ...change } : p)))
  const nTicked = shown.filter((p) => ticked.includes(p.id)).length

  const renderPage = (page: Page, below?: Page) => {
    const back = { label: `Back to ${below ? projects.find((p) => p.id === below.id)?.name ?? below.id : "Projects"}`, onClick: stack.back }
    if (page.type === "client") {
      return (
        <RecordPage back={back} title={page.id}>
          <RecordPageSection title="Projects">
            <ChipList items={projects.filter((p) => p.client === page.id)} onOpen={(id) => stack.open({ type: "project", id })} />
          </RecordPageSection>
        </RecordPage>
      )
    }
    const p = projects.find((x) => x.id === page.id)!
    return (
      <RecordPage wide back={back} subtitle={p.id} title={<InlineTitle label="Project name" value={p.name} onSave={(name) => patch(p.id, { name })} />} actions={<Button size="lg">Share</Button>}>
        <SelectBar aria-label="Status" choices={statuses} value={p.status} onValueChange={(status) => patch(p.id, { status })} />
        <RecordPageFields>
          <RecordPageField label="Client"><ChipList items={[{ id: p.client, name: p.client }]} onOpen={(id) => stack.open({ type: "client", id })} /></RecordPageField>
          <RecordPageField label="Team">{p.owner}</RecordPageField>
          <RecordPageField label="Due date"><DueDate date={p.due} done={p.status === "done"} today={today} /></RecordPageField>
          <RecordPageField label="Budget" />
        </RecordPageFields>
        <RecordPageSection title="Progress" actions={<span className="text-ink-muted">{plural(p.tasks.length, "task")}</span>}>
          <div className="grid grid-cols-4 gap-4">
            {segments(p.tasks).map((s) => <NumberTile key={s.label} swatch={s.color} label={s.label} value={s.value} />)}
          </div>
          <div className="flex items-center gap-3"><ProgressBar segments={segments(p.tasks)} /><span className="shrink-0 font-medium tabular-nums">{pct(p.tasks)}% done</span></div>
        </RecordPageSection>
      </RecordPage>
    )
  }

  return (
    <PageStack stack={stack} renderPage={renderPage}>
      <ListPage>
        <ListPageToolbar
          left={<ListPageTabs value={tab} onValueChange={setTab} tabs={[{ id: "open", label: "Open" }, { id: "complete", label: "Complete" }, { id: "all", label: "All" }]} />}
          right={
            <>
              <FilterSelect label="Client" value={clients} onValueChange={setClients} options={[...new Set(projects.map((p) => p.client))].sort().map((c) => ({ value: c, label: c }))} />
              <ExpandingSearch value={search} onValueChange={setSearch} placeholder="Search projects" />
              <NewShipment />
            </>
          }
        />
        <div className="shrink-0 px-6 pt-4"><ProgressBarLegend title="Progress" items={bands} className="justify-end" /></div>
        <ListPageBody>
          {shown.length === 0 ? <ListPageEmpty>No projects match this search or filter.</ListPageEmpty> : (
            <DataList
              name="demo.projects" columns={columns} minWidth={860} aria-label="Projects"
              lead={{ width: 32, header: <Checkbox aria-label="Select all" checked={nTicked === shown.length ? true : nTicked ? "indeterminate" : false} onCheckedChange={(v) => setTicked(v === true ? shown.map((p) => p.id) : [])} /> }}
            >
              {shown.map((p, i) => {
                const open = expanded.includes(p.id)
                const issues = p.tasks.filter((t) => t.issue).length
                return (
                  <React.Fragment key={p.id}>
                    <DataListRow expandable selected={ticked.includes(p.id)} aria-label={`Open ${p.name}`} onClick={() => stack.open({ type: "project", id: p.id })}>
                      <DataListSelectCell label={`Select ${p.name}`} checked={ticked.includes(p.id)} onCheckedChange={() => setTicked((t) => flip(t, p.id))} />
                      <DataListTitleCell label={`tasks of ${p.name}`} open={open} onOpenChange={() => setExpanded((e) => flip(e, p.id))}>{p.name}</DataListTitleCell>
                      <DataListCell><CellChips items={[p.client]} /></DataListCell>
                      <DataListCell><Status id={p.status} /></DataListCell>
                      <DataListCell><DueDate date={p.due} done={p.status === "done"} today={today} /></DataListCell>
                      <DataListCell className="flex items-center gap-2">
                        {p.tasks.length ? <><ProgressBar segments={segments(p.tasks)} /><span className="w-9 shrink-0 text-right tabular-nums">{pct(p.tasks)}%</span></> : <CellEmpty />}
                        {issues > 0 && <IssueMarker>{issues}</IssueMarker>}
                      </DataListCell>
                    </DataListRow>
                    {open && (
                      <>
                        {p.tasks.length === 0 ? <ListPageEmpty className="ml-[52px]">No tasks in this project yet.</ListPageEmpty> : (
                          <DataList name="demo.tasks" columns={taskColumns} indent={52} minWidth={560} aria-label={`Tasks of ${p.name}`}>
                            {p.tasks.map((t) => {
                              const band = bands.find((b) => b.key === t.status)!
                              return (
                                <DataListRow key={t.id}>
                                  <DataListCell>{t.name}</DataListCell>
                                  <DataListCell><ChoicePill color={band.color}>{band.label}</ChoicePill></DataListCell>
                                  <DataListCell><DueDate date={t.due} done={t.status === "done"} today={today} /></DataListCell>
                                </DataListRow>
                              )
                            })}
                          </DataList>
                        )}
                        {i < shown.length - 1 && <DataListRepeatHeader />}
                      </>
                    )}
                  </React.Fragment>
                )
              })}
            </DataList>
          )}
        </ListPageBody>
        <ListPageCount>{shown.length === inTab.length ? plural(shown.length, "project") : `${shown.length} of ${plural(inTab.length, "project")}`}{nTicked > 0 && ` · ${nTicked} selected`}</ListPageCount>
      </ListPage>
    </PageStack>
  )
}

function GroupedPage() {
  const [openId, setOpenId] = React.useState<string | null>(null)
  const groups = statuses.map((s) => ({ ...s, rows: initial.filter((p) => p.status === s.id) })).filter((g) => g.rows.length)
  const current = initial.find((p) => p.id === openId)
  return (
    <ListPage>
      <ListPageBody frozen>
        {groups.map((g) => (
          <DataList key={g.id} name="demo.grouped" columns={groupColumns} aria-label={g.name} minWidth={1240} group={{ label: "Status", value: <ChoicePill color={g.color}>{g.name}</ChoicePill>, count: g.rows.length }}>
            {g.rows.map((p) => (
              <DataListRow key={p.id} selected={p.id === openId} aria-label={`Open ${p.name}`} onClick={() => setOpenId(p.id)}>
                <DataListCell>{p.name}</DataListCell>
                <DataListCell><CellChips items={[p.client]} /></DataListCell>
                <DataListCell>{p.owner}</DataListCell>
                <DataListCell><DueDate date={p.due} done={p.status === "done"} today={today} /></DataListCell>
                <DataListCell className="tabular-nums">{p.tasks.length || <CellEmpty />}</DataListCell>
                <DataListCell>{p.tasks.length ? <ProgressBar value={pct(p.tasks) / 100} /> : <CellEmpty />}</DataListCell>
              </DataListRow>
            ))}
          </DataList>
        ))}
      </ListPageBody>
      <RecordSheet recordId={openId} open={!!current} onOpenChange={(o) => { if (!o) setOpenId(null) }} title={current?.name} titleSize="small" onTitleChange={() => {}} onCopyLink={() => {}} {...recordNav(groups.flatMap((g) => g.rows.map((p) => p.id)), openId, setOpenId)}>
        {current && (
          <>
            <RecordSheetSection title="Details">
              <RecordSheetField label="Client"><CellChips items={[current.client]} /></RecordSheetField>
              <RecordSheetField label="Status"><Status id={current.status} /></RecordSheetField>
              <RecordSheetField label="Due date"><DueDate date={current.due} done={current.status === "done"} today={today} /></RecordSheetField>
              <RecordSheetField label="Team">{current.owner}</RecordSheetField>
            </RecordSheetSection>
            <RecordSheetSection title="Tasks">{current.tasks.length ? <ul className="flex flex-col gap-2">{current.tasks.map((t) => <li key={t.id}>{t.name}</li>)}</ul> : <p className="text-ink-muted">No tasks yet.</p>}</RecordSheetSection>
          </>
        )}
      </RecordSheet>
    </ListPage>
  )
}

const items = ["Oak desk", "Task chair", "Desk lamp", "Monitor arm"]
function NewShipment() {
  const [open, setOpen] = React.useState(new URLSearchParams(location.search).get("open") === "form")
  const [step, setStep] = React.useState(1)
  const [picked, setPicked] = React.useState<string[]>(["Oak desk"])
  const [target, setTarget] = React.useState("")
  const [files, setFiles] = React.useState<Record<string, string>>({})
  const ready = [picked.length > 0, true, !!target][step - 1]
  return (
    <FormDialog
      open={open}
      onOpenChange={(o) => { setOpen(o); if (o) { setStep(1); setTarget("") } }}
      trigger={<Button variant="primary">New Shipment</Button>}
      title="New shipment"
      description="Pick the items, check them, then choose where they go."
      footer={
        <>
          <span className="mr-auto text-ink-muted">{plural(picked.length, "item")} selected</span>
          {step > 1 ? <Button size="lg" onClick={() => setStep(step - 1)}>Back</Button> : <Button size="lg" onClick={() => setOpen(false)}>Cancel</Button>}
          <Button size="lg" variant="primary" disabled={!ready} onClick={() => (step < 3 ? setStep(step + 1) : setOpen(false))}>{step < 3 ? "Next" : "Save Shipment"}</Button>
        </>
      }
    >
      <Steps steps={["Items", "Check", "Shipment"]} current={step} className="mb-5" />
      {step === 1 && (
        <DataList name="demo.pick" lead={{ width: 32 }} columns={[{ id: "item", label: "Item", track: "1fr" }, { id: "stock", label: "In stock", track: "120px" }]}>
          {items.map((it, i) => {
            const toggle = () => setPicked((p) => (p.includes(it) ? p.filter((x) => x !== it) : [...p, it]))
            return (
              <DataListRow key={it} selected={picked.includes(it)} onClick={toggle}>
                <DataListSelectCell label={`Select ${it}`} checked={picked.includes(it)} onCheckedChange={toggle} />
                <DataListCell>{it}</DataListCell><DataListCell className="tabular-nums">{(i + 1) * 7}</DataListCell>
              </DataListRow>
            )
          })}
        </DataList>
      )}
      {step === 2 && picked.map((it) => (
        <div key={it} className="grid grid-cols-[1fr_1fr_160px] items-center gap-2 border-b border-hairline py-1.5">
          <span className="truncate px-2 font-medium">{it}</span>
          <Input aria-label={`Note for ${it}`} placeholder="Add a note" />
          <FileButton size="lg" accept="image/*" onFiles={([f]) => setFiles((x) => ({ ...x, [it]: f.name }))}><span className="truncate">{files[it] ?? "Add photo"}</span></FileButton>
        </div>
      ))}
      {step === 3 && (
        <OptionCards aria-label="Shipment" value={target} onValueChange={setTarget}>
          <OptionCard value="12" hint="Open · 3 items">SHP-12</OptionCard>
          <OptionCard value="11" hint="Open · 8 items">SHP-11</OptionCard>
          <OptionCard value="new"><PlusIcon />Create a new shipment</OptionCard>
          {target === "new" && <Field className="ml-7"><FieldLabel htmlFor="ship-name">Shipment name</FieldLabel><Input id="ship-name" autoFocus /></Field>}
        </OptionCards>
      )}
    </FormDialog>
  )
}

export function Records() {
  const [status, setStatus] = React.useState("active")
  const [notes, setNotes] = React.useState("Click here, type, and click outside to save.")
  const [files, setFiles] = React.useState(photos)
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1 border-t border-hairline pt-8">
        <h2 className="text-page-heading">Lists and record pages</h2>
        <p className="text-subtitle text-ink-muted">Everything a custom interface page needs: resizable lists, filters, record pages and multi-step forms.</p>
      </header>

      <Section title="List page, expandable rows, record page">
        <p className="text-ink-muted">Drag a column edge, expand a row, or open a project and then its client. New Shipment opens the multi-step form.</p>
        <Frame><ProjectsPage /></Frame>
      </Section>
      <Section title="Grouped list, frozen first column, record sheet">
        <p className="text-ink-muted">Scroll sideways, collapse a group, or open a row to step through records.</p>
        <Frame><GroupedPage /></Frame>
      </Section>

      <Section title="Select bar, long text, attachments">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-4">
            <Field><FieldLabel>Status</FieldLabel><SelectBar aria-label="Status" choices={statuses} value={status} onValueChange={setStatus} /></Field>
            <Field><FieldLabel htmlFor="rec-notes">Notes</FieldLabel><LongTextField id="rec-notes" value={notes} onSave={setNotes} /></Field>
          </div>
          <Field>
            <FieldLabel>Photos</FieldLabel>
            <AttachmentField value={files} onAdd={(added) => setFiles((f) => [...f, ...added.map((a) => { const url = URL.createObjectURL(a); return { id: url, name: a.name, url, thumbnailUrl: a.type.startsWith("image/") ? url : undefined } })])} />
          </Field>
        </div>
      </Section>
      <Section title="Notice, issue marker, issue note">
        <div className="grid grid-cols-2 gap-3">
          <Notice tone="success" title="Task added to Website refresh">You have 4 hours left on this project.</Notice>
          <Notice tone="warning" title="Not enough stock">Only 2 of 5 desks are available.</Notice>
        </div>
        <div className="flex items-center gap-3"><span className="font-medium">Copy review</span><IssueMarker>2 failed</IssueMarker></div>
        <IssueNote title="Review comment">Two pages are missing alt text.</IssueNote>
      </Section>
      <Section title="Steps, progress bar, number tiles, chips">
        <Steps steps={["Items", "Check", "Shipment"]} current={2} />
        <div className="grid grid-cols-2 gap-6"><ProgressBar value={0.62} /><ProgressBar segments={bands.map((b, i) => ({ ...b, value: 5 - i }))} /></div>
        <div className="grid grid-cols-3 gap-4">
          <NumberTile label="Items" value="24" color="grayLight2" /><NumberTile label="Checked" value="21" color="greenLight2" /><NumberTile label="Flagged" value="3" color="orangeLight2" />
        </div>
        <ChipList max={4} onOpen={() => {}} items={Array.from({ length: 9 }, (_, i) => ({ id: `${i}`, name: `SHP-${i + 1}` }))} />
        <div className="flex items-center gap-6"><DueDate date={new Date(2026, 11, 27)} today={today} /><DueDate date={new Date(2027, 0, 14)} today={today} /><AttachmentThumbs value={photos} /></div>
      </Section>
    </div>
  )
}
