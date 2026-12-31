import type { ActivityEntry } from "../src/components/ui/activity-panel"
import type { FieldDef, Person, RecordData } from "../src/lib/records"
import archive from "./img/archive.svg"
import harbour from "./img/harbour.svg"
import kiosk from "./img/kiosk.svg"
import survey from "./img/survey.svg"
import wall from "./img/wall.svg"

// Made-up projects, the same ones as in the lab base, so pages can be compared with Airtable's own.
const choices = (s: string) => s.split(",").map((x) => { const [name, color] = x.split(":"); return { id: name, name, color } }) as NonNullable<FieldDef["choices"]>
export const f = {
  name: { id: "name", name: "Name", type: "text" },
  status: { id: "status", name: "Status", type: "singleSelect", choices: choices("Planned:grayLight2,In progress:blueLight2,In review:yellowLight2,Done:greenLight2,Blocked:redBright") },
  tags: { id: "tags", name: "Tags", type: "multiSelect", choices: choices("Design:purpleLight2,Build:cyanLight2,Research:orangeLight2") },
  start: { id: "start", name: "Start", type: "date" },
  due: { id: "due", name: "Due", type: "date" },
  progress: { id: "progress", name: "Progress", type: "percent" },
  budget: { id: "budget", name: "Budget", type: "currency", symbol: "€" },
  priority: { id: "priority", name: "Priority", type: "rating" },
  approved: { id: "approved", name: "Approved", type: "checkbox" },
  phase: { id: "phase", name: "Phase", type: "singleSelect", choices: choices("Idea:grayLight2,Brief approved:blueLight2,Permits:yellowLight2,Production:cyanLight2,Installation:orangeLight2,Live:greenLight2,On hold:redLight2,Archived:purpleLight2") },
  owner: { id: "owner", name: "Owner", type: "people" },
  photos: { id: "photos", name: "Photos", type: "attachment" },
  email: { id: "email", name: "Contact email", type: "email" },
  website: { id: "website", name: "Website", type: "url" },
  phone: { id: "phone", name: "Phone", type: "phone" },
  spent: { id: "spent", name: "Time spent", type: "duration" },
  site: { id: "site", name: "Site", type: "link" },
  brief: { id: "brief", name: "Brief", type: "longText" },
  kickoff: { id: "kickoff", name: "Kickoff", type: "dateTime" },
  team: { id: "team", name: "Team", type: "people", multiple: true },
  barcode: { id: "barcode", name: "Barcode", type: "barcode" },
  number: { id: "number", name: "Number", type: "autoNumber" },
  left: { id: "left", name: "Budget left", type: "formula" },
  created: { id: "created", name: "Created", type: "dateTime" },
  siteType: { id: "siteType", name: "Site type", type: "lookup", choices: choices("Museum:purpleLight2,Outdoor:greenLight2") },
} satisfies Record<string, FieldDef>
export const fields: FieldDef[] = Object.values(f)

export const people: Person[] = [
  { id: "ada", name: "Ada Okafor", email: "ada@example.com" }, { id: "ben", name: "Ben Lindqvist", email: "ben@example.com" },
  { id: "cleo", name: "Cleo Martin", email: "cleo@example.com" }, { id: "dev", name: "Dev Patel", email: "dev@example.com" },
]
const images = { archive, harbour, kiosk, survey, wall }
const photo = (names: (keyof typeof images)[]) => names.map((name) => ({ id: name, name: `${name}.svg`, url: images[name], thumbnailUrl: images[name] }))
const row = (name: string, status: string, tags: string, start: string, due: string, progress: number, budget: number, priority: number, approved: boolean, phase: string, owner: number | null, photos: (keyof typeof images)[], more = {}): RecordData =>
  ({ id: name, fields: { name, status, tags: tags.split(" "), start, due, progress, budget, priority, approved, phase, owner: owner === null ? null : people[owner], photos: photo(photos), ...more } })

export const projects: RecordData[] = [
  row("Roof sensor pilot", "Blocked", "Design Build Research", "2027-01-18", "2027-03-17", 0.16, 11260, 1, false, "On hold", 1, []),
  row("Visitor survey", "In review", "Research", "2026-12-14", "2027-01-08", 0.87, 2915, 3, false, "Live", 0, ["survey"]),
  row("Ticket kiosk refresh", "In progress", "Design Build", "2027-01-04", "2027-01-21", 0.42, 18720, 4, true, "Installation", null, ["kiosk", "wall"], { email: "kiosk@example.com", website: "https://example.com/kiosk", phone: "+44 20 7946 0958", spent: 45000, site: ["Glasshouse Museum"], siteType: ["Museum"], barcode: "4006381333931", number: 2, left: 10858, created: "2026-12-31T09:40:00", brief: "# Goal\nShorter queues at the **main entrance**.\n\n- Two kiosks\n- Card _and_ phone payment\n\n[ ] Order screens\n[x] Measure the hall" }),
  row("Harbour signage", "Planned", "Design", "2027-01-11", "2027-02-09", 0.35, 4350, 2, false, "Production", 2, ["harbour"]),
  row("Archive scanning", "Done", "Build Research", "2026-11-16", "2026-12-04", 1, 7480, 5, true, "Archived", 3, ["archive"]),
  row("Café menu boards", "In review", "Design", "2027-01-05", "2027-01-12", 0.75, 1840, 1, false, "Production", 0, []),
  row("Garden lighting", "Planned", "Build", "2027-01-12", "2027-01-29", 0.05, 9650, 2, false, "Permits", 1, []),
  row("Audio guide", "In progress", "Research", "2027-01-06", "2027-01-15", 0.6, 5200, 3, false, "Production", 2, []),
]
export const sites = ["Glasshouse Museum", "Harbour Pier 4", "Old Town Library", "Riverside Park"]
export const today = new Date(2026, 11, 31)

const ago = (minutes: number) => new Date(Date.now() - minutes * 60000)
export const sampleActivity: Record<string, ActivityEntry[]> = {
  "Ticket kiosk refresh": [
    { id: "h1", type: "change", person: people[1], at: ago(2900), changes: [{ field: f.phase, from: "Production", to: "Installation" }, { field: f.tags, from: ["Design"], to: ["Design", "Build"] }, { field: f.progress, from: 0.3, to: 0.42 }, { field: f.site, from: null, to: ["Glasshouse Museum"] }] },
    { id: "c1", type: "comment", person: people[2], at: ago(190), text: "The first kiosk is in place. @[Ada Okafor] can you check the screen height?" },
    { id: "c2", type: "comment", person: people[0], at: ago(55), text: "Looks good. The second one arrives next week." },
  ],
}
