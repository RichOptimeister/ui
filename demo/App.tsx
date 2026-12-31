import * as React from "react"
import { CopyIcon, DotsThreeIcon, FunnelSimpleIcon, InfoIcon, PlusIcon, SortAscendingIcon, TrashIcon, WarningIcon, CheckCircleIcon, XCircleIcon } from "@phosphor-icons/react"
import { Button } from "../src/components/ui/button"
import { IconButton, ExpandButton } from "../src/components/ui/icon-button"
import { Input } from "../src/components/ui/input"
import { Textarea } from "../src/components/ui/textarea"
import { Field, FieldLabel, FieldError, FieldValue } from "../src/components/ui/field"
import { Checkbox } from "../src/components/ui/checkbox"
import { Switch } from "../src/components/ui/switch"
import { StatusBadge, ChoicePill, statusLabels } from "../src/components/ui/badge"
import { LinkChip } from "../src/components/ui/link-chip"
import { Card, CardContent, CardHeader, CardTitle } from "../src/components/ui/card"
import { NumberTile } from "../src/components/ui/number-tile"
import { SectionHeader } from "../src/components/ui/section-header"
import { Separator } from "../src/components/ui/separator"
import { TooltipProvider } from "../src/components/ui/tooltip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../src/components/ui/tabs"
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "../src/components/ui/dropdown-menu"
import { Alert, AlertDescription, AlertTitle } from "../src/components/ui/alert"
import { Avatar, AvatarFallback } from "../src/components/ui/avatar"
import { Skeleton } from "../src/components/ui/skeleton"
import { Interface } from "./Interface"
import { SettingsDemo } from "./Settings"
import { Extended } from "./Extended"
import { AirtableViews } from "./AirtableViews"
import { ProgressDemo } from "./Progress"
import { Records } from "./Records"
import { choiceHues, choiceTiers, type ChoiceColor } from "../src/lib/choice-colors"

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader>{title}</SectionHeader>
      {children}
    </section>
  )
}

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>

export function App() {
  const [rowHeight, setRowHeight] = React.useState("medium")
  const [wrap, setWrap] = React.useState(false)
  const [tags, setTags] = React.useState<{ name: string; color: ChoiceColor }[]>([
    { name: "Wholesale", color: "blueLight2" },
    { name: "Priority", color: "redLight2" },
    { name: "EU", color: "purpleLight2" },
  ])
  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-[1000px] flex-col gap-8 px-6 py-8">
        <header className="flex flex-col gap-1">
          <h1 className="text-page-heading">Airtable Native UI</h1>
          <p className="text-subtitle text-ink-muted">React, Tailwind v4 and Radix. Airtable originals first, then the extended set. Every value is from the measured specs unless the source marks it GUESS.</p>
        </header>

        <Section title="Button">
          <Row>
            <Button variant="primary">New order</Button>
            <Button>Cancel</Button>
            <Button variant="ghost"><FunnelSimpleIcon />Filter</Button>
            <Button variant="danger">Delete record</Button>
            <Button variant="link">Clear form</Button>
            <Button variant="primary" size="lg">Create</Button>
            <Button size="sm">Today</Button>
            <Button variant="primary" disabled>Create</Button>
          </Row>
          <Row>
            <IconButton label="More actions" icon={<DotsThreeIcon />} />
            <IconButton label="Copy link" icon={<CopyIcon />} />
            <IconButton label="Sort" icon={<SortAscendingIcon />} data-state="open" />
            <ExpandButton />
          </Row>
        </Section>

        <Section title="Inputs">
          <div className="grid grid-cols-2 gap-4">
            <Field><FieldLabel htmlFor="name">Order name</FieldLabel><Input id="name" placeholder="e.g. PO-1042" /></Field>
            <Field><FieldLabel htmlFor="email">Email</FieldLabel><Input id="email" defaultValue="not-an-email" aria-invalid /><FieldError>Enter a valid email address.</FieldError></Field>
            <Field><FieldLabel htmlFor="dis">Created by</FieldLabel><Input id="dis" defaultValue="Automation" disabled /></Field>
            <Field><FieldLabel>Order number</FieldLabel><FieldValue>1042</FieldValue></Field>
            <Field className="col-span-2"><FieldLabel htmlFor="notes">Notes</FieldLabel><Textarea id="notes" placeholder="Add notes" /></Field>
          </div>
          <Row>
            <label className="flex items-center gap-2"><Checkbox defaultChecked /> Checked</label>
            <label className="flex items-center gap-2"><Checkbox /> Unchecked</label>
            <label className="flex items-center gap-2"><Checkbox checked="indeterminate" /> Mixed</label>
            <label className="flex items-center gap-2"><Checkbox disabled /> Disabled</label>
            <label className="flex items-center gap-2"><Switch defaultChecked /> Notify me</label>
            <label className="flex items-center gap-2"><Switch /> Off</label>
          </Row>
        </Section>

        <Section title="Status badge, choice pill, link chip">
          <Row>{(Object.keys(statusLabels) as (keyof typeof statusLabels)[]).map((s) => <StatusBadge key={s} status={s} />)}</Row>
          <Row>
            {tags.map((t) => (
              <ChoicePill key={t.name} color={t.color} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t.name}</ChoicePill>
            ))}
            <LinkChip>Acme Ltd</LinkChip>
            <LinkChip variant="field" onRemove={() => {}}>Project Atlas</LinkChip>
          </Row>
          <div className="grid grid-cols-[repeat(4,max-content)] gap-x-3 gap-y-2 overflow-x-auto">
            {choiceHues.flatMap((h) => choiceTiers.map((t) => <ChoicePill key={h + t} color={`${h}${t}` as ChoiceColor}>{h + t}</ChoicePill>))}
          </div>
        </Section>

        <Section title="Card, number tile">
          <div className="grid grid-cols-3 gap-4">
            <NumberTile label="Open orders" value="128" description="Not yet shipped" />
            <NumberTile label="Shipped this week" value="42" />
            <Card interactive className="flex flex-col gap-1 p-2">
              <div className="text-card-title">PO-1042</div>
              <div className="mt-1 text-caption text-ink-muted">Status</div>
              <div><StatusBadge status="partial" /></div>
              <div className="mt-1 text-caption text-ink-muted">Client</div>
              <div><LinkChip>Acme Ltd</LinkChip></div>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Orders by region</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2"><Skeleton className="w-3/4" /><Skeleton className="w-1/2" /><Skeleton className="w-2/3" /></CardContent>
          </Card>
        </Section>

        <Section title="Tabs">
          <Tabs defaultValue="details">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="shipments">Shipments</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
            <TabsContent value="details">Details content.</TabsContent>
            <TabsContent value="shipments">Shipments content.</TabsContent>
            <TabsContent value="activity">Activity content.</TabsContent>
          </Tabs>
          <Tabs defaultValue="overview">
            <TabsList variant="dashboard">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="sales">Sales</TabsTrigger>
              <TabsTrigger value="ops">Operations</TabsTrigger>
            </TabsList>
          </Tabs>
        </Section>

        <Section title="Menu">
          <Row>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost">Row height</Button></DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuLabel>Row height</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={rowHeight} onValueChange={setRowHeight}>
                  <DropdownMenuRadioItem value="short">Short</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="medium">Medium</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="tall">Tall</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="xtall">Extra Tall</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={wrap} onCheckedChange={setWrap}>Wrap headers</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><IconButton label="Record actions" icon={<DotsThreeIcon />} /></DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem><PlusIcon />Insert record below</DropdownMenuItem>
                <DropdownMenuItem><CopyIcon />Duplicate record</DropdownMenuItem>
                <DropdownMenuItem disabled>Request review</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive"><TrashIcon />Delete record</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </Row>
        </Section>

        <Section title="Alert">
          <div className="grid grid-cols-2 gap-3">
            <Alert variant="info"><InfoIcon /><AlertTitle>Sync scheduled</AlertTitle><AlertDescription>Orders sync every 15 minutes.</AlertDescription></Alert>
            <Alert variant="success"><CheckCircleIcon /><AlertTitle>Shipment created</AlertTitle><AlertDescription>PO-1042 is ready to release.</AlertDescription></Alert>
            <Alert variant="warning"><WarningIcon /><AlertTitle>Needs attention</AlertTitle><AlertDescription>3 orders have no delivery date.</AlertDescription></Alert>
            <Alert variant="error"><XCircleIcon /><AlertTitle>Sync failed</AlertTitle><AlertDescription>The carrier API did not respond.</AlertDescription></Alert>
          </div>
        </Section>

        <Section title="Avatar">
          <Row>
            <Avatar><AvatarFallback>AM</AvatarFallback></Avatar>
            <Avatar size="md"><AvatarFallback>AL</AvatarFallback></Avatar>
            <Avatar size="lg"><AvatarFallback>JD</AvatarFallback></Avatar>
            <Separator orientation="vertical" className="h-5" />
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-collaborator pr-2"><Avatar size="md"><AvatarFallback>AM</AvatarFallback></Avatar>Alex</span>
          </Row>
        </Section>
        <Section title="A whole interface">
          <p className="text-ink-muted">Every page type with the same sample records. Pick a page at the left; filter, edit, drag and right-click work.</p>
          <div className="h-[760px] overflow-hidden rounded-control shadow-field xl:-mx-24"><Interface /></div>
        </Section>
        <Section title="Builder settings panel"><SettingsDemo /></Section>
        <AirtableViews />
        <ProgressDemo />
        <Records />
        <Extended />
      </main>
    </TooltipProvider>
  )
}
