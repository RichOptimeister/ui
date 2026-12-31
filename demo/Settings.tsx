import * as React from "react"
import { DataGrid } from "../src/components/ui/data-grid"
import { rowHeightPx, type RowHeight } from "../src/components/ui/row-height-menu"
import { FieldVisibility, SegmentedControl, SettingsInput, SettingsPanel, SettingsPopover, SettingsRow, SettingsSection, SettingsSelect, SettingsSwitch } from "../src/components/ui/settings-panel"
import { sortRecords } from "../src/lib/records"
import { f, projects } from "./sample"

const all = [f.name, f.status, f.tags, f.due, f.budget, f.priority]
const none = { value: "none", label: "None" }

/** The builder's settings panel, wired to a grid. */
export function SettingsDemo() {
  const [name, setName] = React.useState("All projects")
  const [hidden, setHidden] = React.useState<string[]>([])
  const [sort, setSort] = React.useState("none")
  const [group, setGroup] = React.useState("status")
  const [height, setHeight] = React.useState<RowHeight>("short")
  const [wrap, setWrap] = React.useState(false)
  const [mode, setMode] = React.useState<"off" | "inline">("inline")
  const [records, setRecords] = React.useState(projects)
  const fields = all.filter((x) => !hidden.includes(x.id) || x === f.name)
  const options = [none, ...all.map((x) => ({ value: x.id, label: x.name }))]
  return (
    <div className="flex h-[620px] overflow-hidden rounded-control bg-canvas shadow-field">
      <DataGrid className="max-md:hidden" fields={fields} records={sortRecords(records, sort === "none" ? [] : [{ fieldId: sort, descending: false }], all)} group={group === "none" ? undefined : { fieldId: group, descending: false }} rowHeight={rowHeightPx[height]} wrapHeaders={wrap}
        onCellChange={mode === "off" ? undefined : (id, field, value) => setRecords((r) => r.map((x) => (x.id === id ? { ...x, fields: { ...x.fields, [field]: value } } : x)))} />
      <SettingsPanel path={[{ label: "Page" }]} title="Grid" className="max-md:w-full max-md:border-l-0">
        <SettingsSection><SettingsRow label="Page name"><SettingsInput aria-label="Page name" value={name} onChange={(e) => setName(e.target.value)} /></SettingsRow></SettingsSection>
        <SettingsSection title="Data">
          <SettingsRow label="Fields"><SettingsPopover title="Fields" value={`${fields.length} visible`}><FieldVisibility fields={all.slice(1)} hidden={hidden} onHiddenChange={setHidden} /></SettingsPopover></SettingsRow>
          <SettingsRow label="Sort by"><SettingsSelect aria-label="Sort by" options={options} value={sort} onValueChange={setSort} /></SettingsRow>
          <SettingsRow label="Group by"><SettingsSelect aria-label="Group by" options={[none, { value: "status", label: "Status" }, { value: "priority", label: "Priority" }]} value={group} onValueChange={setGroup} /></SettingsRow>
        </SettingsSection>
        <SettingsSection title="Appearance">
          <SettingsRow label="Row height"><SegmentedControl aria-label="Row height" value={height} onValueChange={setHeight} options={[{ value: "short", label: "S" }, { value: "medium", label: "M" }, { value: "tall", label: "L" }]} /></SettingsRow>
          <SettingsSwitch label="Wrap headers" help="Long field names take several lines" checked={wrap} onCheckedChange={setWrap} />
        </SettingsSection>
        <SettingsSection title="User actions" description="Applies to everyone who opens this page">
          <SettingsRow label="Edit records" help="Inline: click a cell and type"><SegmentedControl aria-label="Edit records" value={mode} onValueChange={setMode} options={[{ value: "off", label: "Off" }, { value: "inline", label: "Inline" }]} /></SettingsRow>
        </SettingsSection>
      </SettingsPanel>
    </div>
  )
}
