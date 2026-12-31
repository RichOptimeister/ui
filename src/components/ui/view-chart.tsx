"use client"

import * as React from "react"
import {
  Bar, BarChart as RBarChart, CartesianGrid, Cell, Line, LineChart as RLineChart, Pie, PieChart as RPieChart, ResponsiveContainer, Scatter,
  ScatterChart as RScatterChart, Tooltip, XAxis, YAxis,
} from "recharts"
import { cn } from "../../lib/utils"

// Airtable's chart elements, ready made: pass rows, get the native look. MEASURED 31 Dec 2026: card with a 55px header (15px/500 title,
// 11px description) and 32px around the chart; 12px #91959c axis text without lines, 10% grid lines, names at -45 degrees when tight;
// bars #4787cd with round tops, 2px line without dots, 5.5px scatter dots; pie slices with a 2px white gap and % labels, legend at the right.
// For full control over a chart use chart.tsx.
export type ChartRow = { name: string; value: number }

const axis = { fontSize: 12, fill: "var(--color-ink-placeholder)" }
const colors = ["var(--color-chart-cyan)", "var(--color-chart-yellow)", "var(--color-chart-pink)", "var(--color-chart-blue)", "var(--color-chart-green)", "var(--color-chart-purple)"] // Airtable's own order for slices
const plain = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 })
type Common = { format?: (value: number) => string; /** Names in the tooltip. */ nameLabel?: string; valueLabel?: string; height?: number; className?: string }

function Tip({ rows }: { rows: [string, string][] }) {
  return (
    <div className="grid grid-cols-[auto_auto] gap-x-2 gap-y-1 rounded-chip bg-canvas p-2 text-[12px] leading-4 text-ink shadow-popover-lg">
      {rows.map(([k, v]) => <React.Fragment key={k}><span className="text-ink-muted">{k}:</span><b className="font-semibold">{v}</b></React.Fragment>)}
    </div>
  )
}

/** The white card around a chart. */
function ChartCard({ title, description, actions, className, children, ...props }: Omit<React.ComponentProps<"section">, "title"> & { title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section data-slot="chart-card" className={cn("flex h-80 min-w-0 flex-col rounded-control bg-canvas text-ink shadow-field", className)} {...props}>
      <header className="flex min-h-[55px] shrink-0 items-center border-b border-black/5 py-[17.5px] pr-4 pl-6">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-element-title" style={{ fontFamily: "inherit" }}>{title}</h3>
          {description && <p className="truncate text-[11px] leading-[16.5px] text-ink-muted">{description}</p>}
        </div>
        {actions && <div className="-my-2 shrink-0">{actions}</div>}
      </header>
      <div className="min-h-0 flex-1 p-8">{children}</div>
    </section>
  )
}

function Frame({ className, height, label, children }: { className?: string; height?: number; label: string; children: React.ReactElement }) {
  return <div role="img" aria-label={label} className={cn("size-full min-h-0 min-w-0 [&_*]:outline-none", className)} style={{ height }}><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
}
const describe = (kind: string, data: ChartRow[], f: (n: number) => string) => `${kind}. ${data.map((d) => `${d.name}: ${f(d.value)}`).join(", ")}`
const nameAxis = { dataKey: "name", axisLine: { stroke: "var(--color-hairline)" }, tickLine: false, interval: "equidistantPreserveStart" as const, angle: -45, textAnchor: "end" as const, tick: axis, height: 64, tickMargin: 4 }
/** Round steps from zero: 0, 10,000, 20,000. The highest value may stick out a little above the last line, as in Airtable. */
function valueTicks(values: number[], count = 5) {
  const max = Math.max(0, ...values), min = Math.min(0, ...values), rough = (max - min || 1) / count, p = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 5, 10].map((n) => n * p).find((n) => n >= rough)!
  const ticks: number[] = []
  for (let i = Math.floor(min / step); i <= Math.round(max / step); i++) ticks.push(i * step)
  return { ticks, domain: [ticks[0], Math.max(max, ticks[ticks.length - 1]) || 1] as [number, number] }
}
const valueAxis = { axisLine: false, tickLine: false, tick: axis, width: "auto" as const, interval: 0 as const }

function BarChart({ data, format = plain, nameLabel = "Name", valueLabel = "Value", colorful, height, className }: Common & { data: ChartRow[]; /** A colour per bar instead of all blue. */ colorful?: boolean }) {
  return (
    <Frame {...{ className, height }} label={describe("Bar chart", data, format)}>
      <RBarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barCategoryGap="10%">
        <CartesianGrid vertical={false} stroke="var(--color-hairline)" syncWithTicks />
        <XAxis {...nameAxis} interval={0} />
        <YAxis {...valueAxis} {...valueTicks(data.map((d) => d.value), 4)} tickFormatter={format} />
        <Tooltip isAnimationActive={false} cursor={false} content={({ active, payload }) => active && payload?.[0] ? <Tip rows={[[nameLabel, payload[0].payload.name], [valueLabel, format(payload[0].payload.value)]]} /> : null} />
        <Bar dataKey="value" fill={colors[3]} radius={[4, 4, 0, 0]} isAnimationActive={false}>{colorful && data.map((d, i) => <Cell key={d.name} fill={colors[i % colors.length]} />)}</Bar>
      </RBarChart>
    </Frame>
  )
}

function LineChart({ data, format = plain, nameLabel = "Name", valueLabel = "Value", height, className }: Common & { data: ChartRow[] }) {
  return (
    <Frame {...{ className, height }} label={describe("Line chart", data, format)}>
      <RLineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-hairline)" syncWithTicks />
        <XAxis {...nameAxis} padding={{ left: 20, right: 10 }} />
        <YAxis {...valueAxis} {...valueTicks(data.map((d) => d.value))} tickFormatter={format} />
        <Tooltip isAnimationActive={false} cursor={false} content={({ active, payload }) => active && payload?.[0] ? <Tip rows={[[nameLabel, payload[0].payload.name], [valueLabel, format(payload[0].payload.value)]]} /> : null} />
        <Line dataKey="value" stroke={colors[3]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
      </RLineChart>
    </Frame>
  )
}

function ScatterChart({ data, format = plain, formatX = plain, xLabel = "X", valueLabel = "Y", height, className }: Omit<Common, "nameLabel"> & { data: { x: number; y: number; name?: string }[]; formatX?: (value: number) => string; xLabel?: string }) {
  return (
    <Frame {...{ className, height }} label={`Scatter chart. ${data.map((d) => `${formatX(d.x)}, ${format(d.y)}`).join("; ")}`}>
      <RScatterChart margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--color-hairline)" syncWithTicks />
        <XAxis type="number" dataKey="x" axisLine={false} tickLine={false} tick={axis} tickFormatter={formatX} tickCount={11} />
        <YAxis type="number" dataKey="y" {...valueAxis} {...valueTicks(data.map((d) => d.y))} tickFormatter={format} />
        <Tooltip isAnimationActive={false} cursor={false} content={({ active, payload }) => { const d = active && payload?.[0]?.payload; return d ? <Tip rows={[...(d.name ? [["Name", d.name] as [string, string]] : []), [xLabel, formatX(d.x)], [valueLabel, format(d.y)]]} /> : null }} />
        <Scatter data={data} isAnimationActive={false} shape={(p: { cx?: number; cy?: number }) => <circle cx={p.cx} cy={p.cy} r={2.75} fill={colors[3]} />} />
      </RScatterChart>
    </Frame>
  )
}

function PieChart({ data, donut, format = plain, nameLabel = "Name", valueLabel = "Value", legend = true, height, className }: Common & { data: ChartRow[]; /** A hole in the middle. */ donut?: boolean; /** The list at the right, titled with nameLabel. */ legend?: boolean }) {
  const total = data.reduce((n, d) => n + d.value, 0)
  const share = (v: number) => `${((v / (total || 1)) * 100).toFixed(1)}%`
  return (
    <div className={cn("flex size-full min-w-0 items-start gap-4", className)} style={{ height }}>
      <Frame className="flex-1" label={describe(donut ? "Donut chart" : "Pie chart", data, format)}>
        <RPieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
          <Tooltip isAnimationActive={false} content={({ active, payload }) => active && payload?.[0] ? <Tip rows={[[nameLabel, String(payload[0].name)], [valueLabel, `${format(Number(payload[0].value))} (${share(Number(payload[0].value))})`]]} /> : null} />
          <Pie
            data={data} dataKey="value" nameKey="name" startAngle={90} endAngle={-270} innerRadius={donut ? "51%" : 0} outerRadius="100%" stroke="#fff" strokeWidth={2} isAnimationActive={false} labelLine={false}
            label={({ cx, cy, midAngle = 0, innerRadius, outerRadius, value }) => {
              if (Number(value) / (total || 1) < 0.04) return null
              const r = donut ? (Number(innerRadius) + Number(outerRadius)) / 2 : Number(outerRadius) * 0.65, a = (-midAngle * Math.PI) / 180
              return <text x={Number(cx) + r * Math.cos(a)} y={Number(cy) + r * Math.sin(a)} textAnchor="middle" dominantBaseline="central" fontSize={11} fill="var(--color-ink)">{share(Number(value))}</text>
            }}
          >{data.map((d, i) => <Cell key={d.name} fill={colors[i % colors.length]} />)}</Pie>
        </RPieChart>
      </Frame>
      {legend && (
        <div className="max-w-[40%] shrink-0 text-[12px] leading-4 text-ink-muted">
          <div className="mb-1 truncate text-[14px] leading-[18px] font-medium text-ink-placeholder">{nameLabel}</div>
          <ul>{data.map((d, i) => <li key={d.name} className="flex items-center gap-2"><span aria-hidden className="size-[5.5px] shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} /><span className="truncate">{d.name}</span></li>)}</ul>
        </div>
      )}
    </div>
  )
}

export { ChartCard, BarChart, LineChart, ScatterChart, PieChart }
