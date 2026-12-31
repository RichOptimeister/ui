import * as React from "react"
import { SectionHeader } from "../src/components/ui/section-header"
import { Button } from "../src/components/ui/button"
import { ChoicePill } from "../src/components/ui/badge"
import { ListHeader, ListCell } from "../src/components/ui/list-row"
import { StatusStepper, StatusStepperSideStates } from "../src/components/ui/status-stepper"
import { StackedProgress, ProgressLegend } from "../src/components/ui/stacked-progress"
import { ProgressRing } from "../src/components/ui/progress-ring"
import { TreeList, TreeListRow, treeCheckedState, toggleTreeNode, type TreeNode } from "../src/components/ui/tree-list"
import { SelectionBar } from "../src/components/ui/selection-bar"
import { type ChoiceColor } from "../src/lib/choice-colors"

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-3"><SectionHeader>{title}</SectionHeader>{children}</section>
)

type Row = TreeNode & { name: string; status: string; color: ChoiceColor; done?: [number, number]; children?: Row[] }
const orders: Row[] = [
  {
    id: "k1", name: "Order SO-1042", status: "In progress", color: "blueLight2", done: [3, 5],
    children: [
      { id: "s1", name: "Item I-01", status: "Done", color: "greenBright", children: [
        { id: "v1", name: "Assembly", status: "Done", color: "greenBright" },
        { id: "v2", name: "Inspection", status: "Done", color: "greenBright" },
      ] },
      { id: "s2", name: "Item I-02", status: "Troubleshooting", color: "orangeLight2", children: [
        { id: "v3", name: "Assembly", status: "Done", color: "greenBright" },
        { id: "v4", name: "Inspection", status: "Failed", color: "redLight2" },
      ] },
    ],
  },
  {
    id: "k2", name: "Order SO-1043", status: "Not started", color: "grayLight2", done: [0, 2],
    children: [{ id: "s3", name: "Item I-03", status: "Not started", color: "grayLight2", children: [
      { id: "v5", name: "Assembly", status: "Not started", color: "grayLight2" },
    ] }],
  },
]

export function ProgressDemo() {
  const [open, setOpen] = React.useState<Set<string>>(new Set(["k1", "s2"]))
  const [selected, setSelected] = React.useState<Set<string>>(new Set(["s2", "v3", "v4"]))
  const toggleOpen = (id: string) => setOpen((o) => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n })

  const render = (rows: Row[], level: number): React.ReactNode =>
    rows.map((r) => (
      <React.Fragment key={r.id}>
        <TreeListRow
          level={level}
          label={r.name}
          expandable={!!r.children?.length}
          expanded={open.has(r.id)}
          onExpandedChange={() => toggleOpen(r.id)}
          checked={treeCheckedState(r, selected)}
          onCheckedChange={(v) => setSelected((s) => toggleTreeNode(r, s, v))}
        >
          <ListCell className="w-36 flex-none"><ChoicePill color={r.color}>{r.status}</ChoicePill></ListCell>
          <ListCell className="w-28 flex-none">{r.done && <ProgressRing value={r.done[0]} max={r.done[1]} />}</ListCell>
        </TreeListRow>
        {open.has(r.id) && r.children && render(r.children, level + 1)}
      </React.Fragment>
    ))

  return (
    <>
      <Section title="Status stepper">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <StatusStepper
              steps={[
                { label: "Ordered", state: "done", date: new Date(2026, 10, 3) },
                { label: "Order placed", state: "done", date: new Date(2026, 10, 5) },
                { label: "Parts received", state: "current", date: new Date(2026, 10, 12) },
                { label: "Processing", state: "future" },
                { label: "Delivered", state: "future" },
              ]}
            />
            <StatusStepperSideStates states={[{ label: "Troubleshooting", color: "orangeLight2" }, { label: "Not reported", color: "grayLight2" }]} />
          </div>
        </div>
      </Section>

      <Section title="Stacked progress, progress ring">
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-3">
            <StackedProgress showLabel segments={[{ tone: "done", value: 48 }, { tone: "progress", value: 22 }, { tone: "failed", value: 6 }]} />
            <StackedProgress showLabel max={12} segments={[{ tone: "done", value: 12 }]} />
            <StackedProgress segments={[{ tone: "done", value: 20 }, { tone: "progress", value: 40 }]} />
            <ProgressLegend items={[{ tone: "done", value: 48 }, { tone: "progress", value: 22 }, { tone: "failed", value: 6 }]} />
          </div>
          <div className="flex flex-col gap-3">
            <ProgressRing value={0} max={5} />
            <ProgressRing value={3} max={5} />
            <ProgressRing value={5} max={5} />
          </div>
        </div>
      </Section>

      <Section title="Tree list rows, selection bar">
        <div className="flex flex-col gap-2">
          <SelectionBar
            count={selected.size}
            onClear={() => setSelected(new Set())}
            action={<Button variant="primary">Mark resolved</Button>}
          />
          <TreeList>
            <ListHeader className="[&>div:first-child]:w-10">
              <div className="flex-1 px-2">Name</div>
              <div className="w-36 px-2">Status</div>
              <div className="w-28 px-2">Services</div>
            </ListHeader>
            {render(orders, 0)}
          </TreeList>
        </div>
      </Section>
    </>
  )
}
