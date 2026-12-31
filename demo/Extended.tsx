import * as React from "react"
import { useForm } from "react-hook-form"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
  CalendarBlankIcon, FunnelSimpleIcon, ListBulletsIcon, MagnifyingGlassIcon, RowsIcon, SquaresFourIcon,
  TextBIcon, TextItalicIcon, TextUnderlineIcon, TrayIcon, UserIcon,
} from "@phosphor-icons/react"
import { SectionHeader } from "../src/components/ui/section-header"
import { Button } from "../src/components/ui/button"
import { Input } from "../src/components/ui/input"
import { Label } from "../src/components/ui/label"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../src/components/ui/accordion"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "../src/components/ui/alert-dialog"
import { AspectRatio } from "../src/components/ui/aspect-ratio"
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "../src/components/ui/breadcrumb"
import { ButtonGroup } from "../src/components/ui/button-group"
import { Calendar } from "../src/components/ui/calendar"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../src/components/ui/carousel"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "../src/components/ui/chart"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../src/components/ui/collapsible"
import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from "../src/components/ui/command"
import {
  ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger,
} from "../src/components/ui/context-menu"
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "../src/components/ui/dialog"
import {
  Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "../src/components/ui/drawer"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../src/components/ui/empty"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../src/components/ui/form"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../src/components/ui/hover-card"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "../src/components/ui/input-group"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "../src/components/ui/input-otp"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../src/components/ui/item"
import { Kbd, KbdGroup } from "../src/components/ui/kbd"
import {
  Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger,
} from "../src/components/ui/menubar"
import { NativeSelect, NativeSelectOption } from "../src/components/ui/native-select"
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from "../src/components/ui/navigation-menu"
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "../src/components/ui/pagination"
import { Popover, PopoverContent, PopoverTrigger } from "../src/components/ui/popover"
import { Progress } from "../src/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "../src/components/ui/radio-group"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../src/components/ui/resizable"
import { ScrollArea } from "../src/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../src/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "../src/components/ui/sheet"
import { Slider } from "../src/components/ui/slider"
import { Toaster, toast } from "../src/components/ui/sonner"
import { Spinner } from "../src/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../src/components/ui/table"
import { Toggle } from "../src/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "../src/components/ui/toggle-group"
import { StatusBadge } from "../src/components/ui/badge"
import { LinkChip } from "../src/components/ui/link-chip"

const open = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("open") : null

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionHeader>{title}</SectionHeader>
      {note && <p className="-mt-2 text-caption text-ink-muted">{note}</p>}
      {children}
    </section>
  )
}
const Row = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>

const orders = [
  { id: "PO-1042", client: "Acme Ltd", status: "partial" as const, total: "£12,400" },
  { id: "PO-1043", client: "Northwind", status: "ready" as const, total: "£3,150" },
  { id: "PO-1044", client: "Globex", status: "shipped" as const, total: "£8,720" },
  { id: "PO-1045", client: "Initech", status: "attention" as const, total: "£940" },
]

const chartData = [
  { month: "Jul", orders: 86 }, { month: "Aug", orders: 104 }, { month: "Sep", orders: 92 },
  { month: "Oct", orders: 131 }, { month: "Nov", orders: 118 }, { month: "Dec", orders: 142 },
]
const chartConfig = { orders: { label: "Orders", color: "var(--color-chart-blue)" } } satisfies ChartConfig

function DemoForm() {
  const form = useForm<{ name: string }>({ defaultValues: { name: "" } })
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit((v) => toast.success("Record created", { description: `Name: ${v.name}` }))}
        className="flex max-w-sm flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="name"
          rules={{ required: "Name is required." }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Client name</FormLabel>
              <FormControl><Input placeholder="e.g. Acme Ltd" {...field} /></FormControl>
              <FormDescription>Shown on every order for this client.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <div><Button variant="primary" type="submit">Create client</Button></div>
      </form>
    </Form>
  )
}

export function Extended() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 8))
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1 border-t border-hairline pt-8">
        <h2 className="text-page-heading">Extended set</h2>
        <p className="text-subtitle text-ink-muted">Components that Airtable has no original for, designed with the same tokens. Style choices without a measured source are marked GUESS in the code.</p>
      </header>

      <Section title="Dialog, alert dialog, sheet, drawer">
        <Row>
          <Dialog defaultOpen={open === "dialog"}>
            <DialogTrigger asChild><Button>Open dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Rename view</DialogTitle>
                <DialogDescription>Everyone with access to this interface will see the new name.</DialogDescription>
              </DialogHeader>
              <Input defaultValue="All orders" />
              <DialogFooter>
                <DialogClose asChild><Button>Cancel</Button></DialogClose>
                <Button variant="primary">Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <AlertDialog defaultOpen={open === "alert"}>
            <AlertDialogTrigger asChild><Button variant="danger">Delete record</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete PO-1042?</AlertDialogTitle>
                <AlertDialogDescription>This removes the order and its 3 shipments. You can restore it from trash for 7 days.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Sheet defaultOpen={open === "sheet"}>
            <SheetTrigger asChild><Button>Open side panel</Button></SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>PO-1042</SheetTitle>
                <SheetDescription>Acme Ltd · created 3 Dec</SheetDescription>
              </SheetHeader>
              <div className="grid grid-cols-2 gap-4 px-4">
                <div className="flex flex-col gap-1"><Label>Status</Label><div><StatusBadge status="partial" /></div></div>
                <div className="flex flex-col gap-1"><Label>Client</Label><div><LinkChip>Acme Ltd</LinkChip></div></div>
                <div className="col-span-2 flex flex-col gap-1"><Label htmlFor="ref">Reference</Label><Input id="ref" defaultValue="ACM-2291" /></div>
              </div>
            </SheetContent>
          </Sheet>
          <Drawer>
            <DrawerTrigger asChild><Button>Open drawer</Button></DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Filter orders</DrawerTitle>
                <DrawerDescription>Mobile-style bottom drawer.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter><Button variant="primary">Apply</Button></DrawerFooter>
            </DrawerContent>
          </Drawer>
          <Button onClick={() => toast("Order duplicated", { description: "PO-1046 was created from PO-1042." })}>Show toast</Button>
          <Button onClick={() => toast.error("Sync failed", { description: "The carrier API did not respond." })}>Error toast</Button>
        </Row>
      </Section>

      <Section title="Popover, hover card, context menu, menubar">
        <Row>
          <Popover defaultOpen={open === "popover"}>
            <PopoverTrigger asChild><Button variant="ghost"><FunnelSimpleIcon />Filter</Button></PopoverTrigger>
            <PopoverContent align="start" className="w-[332px]">
              <div className="flex flex-col gap-2">
                <div className="text-label">Filter</div>
                <div className="h-px bg-hairline" />
                <div className="text-body text-ink-muted">No filter conditions are applied</div>
                <Button variant="link" className="self-start">+ Add condition</Button>
              </div>
            </PopoverContent>
          </Popover>
          <HoverCard>
            <HoverCardTrigger asChild><a href="#" className="text-body text-focus underline">Acme Ltd</a></HoverCardTrigger>
            <HoverCardContent className="flex flex-col gap-1">
              <div className="text-label">Acme Ltd</div>
              <div className="text-body text-ink-muted">12 open orders · London</div>
            </HoverCardContent>
          </HoverCard>
          <ContextMenu>
            <ContextMenuTrigger className="flex h-16 w-56 items-center justify-center rounded-control border border-dashed border-hairline text-caption text-ink-muted">Right-click here</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>Expand record</ContextMenuItem>
              <ContextMenuItem>Copy record URL</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">Delete record</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>New base <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
                <MenubarItem>Duplicate</MenubarItem>
                <MenubarSeparator />
                <MenubarItem>Print</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu><MenubarTrigger>Edit</MenubarTrigger><MenubarContent><MenubarItem>Undo</MenubarItem></MenubarContent></MenubarMenu>
            <MenubarMenu><MenubarTrigger>View</MenubarTrigger><MenubarContent><MenubarItem>Grid</MenubarItem></MenubarContent></MenubarMenu>
          </Menubar>
        </Row>
      </Section>

      <Section title="Select, native select, command">
        <Row>
          <Select defaultOpen={open === "select"} defaultValue="medium">
            <SelectTrigger className="w-48"><SelectValue placeholder="Row height" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="short">Short</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="tall">Tall</SelectItem>
              <SelectItem value="xtall">Extra Tall</SelectItem>
            </SelectContent>
          </Select>
          <NativeSelect className="w-48" defaultValue="gbp">
            <NativeSelectOption value="gbp">GBP (£)</NativeSelectOption>
            <NativeSelectOption value="usd">USD ($)</NativeSelectOption>
            <NativeSelectOption value="eur">EUR (€)</NativeSelectOption>
          </NativeSelect>
        </Row>
        <Command className="max-w-sm shadow-popover">
          <CommandInput placeholder="Find a record" />
          <CommandList>
            <CommandEmpty>No records match.</CommandEmpty>
            <CommandGroup heading="Clients">
              <CommandItem><UserIcon />Acme Ltd</CommandItem>
              <CommandItem><UserIcon />Northwind</CommandItem>
              <CommandItem><UserIcon />Globex</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem><CalendarBlankIcon />Go to today<CommandShortcut>⌘T</CommandShortcut></CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </Section>

      <Section title="Radio group, toggle, slider, progress, OTP, input group">
        <div className="grid grid-cols-2 gap-6">
          <RadioGroup defaultValue="grid" className="flex flex-col gap-2">
            <label className="flex items-center gap-2"><RadioGroupItem value="grid" />Grid layout</label>
            <label className="flex items-center gap-2"><RadioGroupItem value="single" />Single column</label>
            <label className="flex items-center gap-2"><RadioGroupItem value="off" disabled />Disabled</label>
          </RadioGroup>
          <div className="flex flex-col gap-3">
            <Row>
              <Toggle aria-label="Bold"><TextBIcon /></Toggle>
              <Toggle aria-label="Italic" defaultPressed><TextItalicIcon /></Toggle>
              <Toggle variant="outline" aria-label="Underline"><TextUnderlineIcon /></Toggle>
              <ToggleGroup type="single" defaultValue="grid" variant="outline">
                <ToggleGroupItem value="grid" aria-label="Grid"><RowsIcon /></ToggleGroupItem>
                <ToggleGroupItem value="gallery" aria-label="Gallery"><SquaresFourIcon /></ToggleGroupItem>
                <ToggleGroupItem value="list" aria-label="List"><ListBulletsIcon /></ToggleGroupItem>
              </ToggleGroup>
            </Row>
            <Slider defaultValue={[40]} max={100} step={1} className="max-w-xs" />
            <Progress value={62} className="max-w-xs" />
          </div>
          <InputOTP maxLength={6}>
            <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
          </InputOTP>
          <InputGroup>
            <InputGroupAddon><MagnifyingGlassIcon /></InputGroupAddon>
            <InputGroupInput placeholder="Search orders" />
            <InputGroupAddon align="inline-end"><InputGroupText>12 results</InputGroupText></InputGroupAddon>
          </InputGroup>
        </div>
      </Section>

      <Section title="Form">
        <DemoForm />
      </Section>

      <Section title="Table, pagination, breadcrumb">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="#">Orders</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="#">Acme Ltd</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>PO-1042</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Order</TableHead><TableHead>Client</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Total</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>{o.id}</TableCell>
                <TableCell><LinkChip>{o.client}</LinkChip></TableCell>
                <TableCell><StatusBadge status={o.status} /></TableCell>
                <TableCell className="text-right tabular-nums">{o.total}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Pagination>
          <PaginationContent>
            <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
            <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
            <PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem>
            <PaginationItem><PaginationLink href="#">3</PaginationLink></PaginationItem>
            <PaginationItem><PaginationEllipsis /></PaginationItem>
            <PaginationItem><PaginationNext href="#" /></PaginationItem>
          </PaginationContent>
        </Pagination>
      </Section>

      <Section title="Accordion, collapsible, navigation menu">
        <Accordion type="single" collapsible defaultValue="a" className="max-w-xl">
          <AccordionItem value="a">
            <AccordionTrigger>What counts as a partial shipment?</AccordionTrigger>
            <AccordionContent>Any order where at least one line has shipped and at least one has not.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>When do orders sync?</AccordionTrigger>
            <AccordionContent>Every 15 minutes.</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Collapsible className="flex max-w-xl flex-col gap-2">
          <CollapsibleTrigger asChild><Button variant="ghost" className="self-start">Show 2 hidden fields</Button></CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-1 text-body text-ink-muted"><div>Warehouse</div><div>Carrier</div></CollapsibleContent>
        </Collapsible>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Views</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[280px] gap-1 p-1">
                  <li><NavigationMenuLink href="#"><div className="text-label">Grid</div><div className="text-caption text-ink-muted">Every field in rows</div></NavigationMenuLink></li>
                  <li><NavigationMenuLink href="#"><div className="text-label">Kanban</div><div className="text-caption text-ink-muted">Cards grouped by status</div></NavigationMenuLink></li>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem><NavigationMenuLink href="#">Automations</NavigationMenuLink></NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </Section>

      <Section title="Calendar, chart, carousel">
        <div className="flex flex-wrap items-start gap-6">
          <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={new Date(2026, 11, 1)} className="rounded-control shadow-popover" />
          <div className="min-w-[320px] flex-1 rounded-control p-4 shadow-field">
            <div className="mb-2 text-element-title">Orders per month</div>
            <ChartContainer config={chartConfig} className="h-[200px] w-full">
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="orders" fill="var(--color-orders)" radius={3} />
              </BarChart>
            </ChartContainer>
          </div>
        </div>
        <Carousel className="mx-12 max-w-sm">
          <CarouselContent>
            {["Warehouse A", "Warehouse B", "Warehouse C"].map((w) => (
              <CarouselItem key={w}>
                <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-control bg-surface-subtle text-element-title">{w}</AspectRatio>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </Section>

      <Section title="Empty, item, kbd, spinner, button group, scroll area, resizable">
        <div className="grid grid-cols-2 gap-6">
          <Empty className="shadow-field">
            <EmptyHeader>
              <EmptyMedia variant="icon"><TrayIcon /></EmptyMedia>
              <EmptyTitle>No records match</EmptyTitle>
              <EmptyDescription>Try removing a filter.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent><Button>Clear filters</Button></EmptyContent>
          </Empty>
          <div className="flex flex-col gap-3">
            <Item variant="outline">
              <ItemMedia variant="icon"><UserIcon /></ItemMedia>
              <ItemContent><ItemTitle>Alex</ItemTitle><ItemDescription>Owner · last active today</ItemDescription></ItemContent>
              <ItemActions><Button size="sm">Manage</Button></ItemActions>
            </Item>
            <Row>
              <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
              <Spinner />
              <div className="max-w-full overflow-x-auto p-1 -m-1"><ButtonGroup><Button>Previous</Button><Button>Today</Button><Button>Next</Button></ButtonGroup></div>
            </Row>
            <ScrollArea className="h-24 rounded-control shadow-field">
              <div className="flex flex-col p-2">{Array.from({ length: 12 }, (_, i) => <div key={i} className="py-1 text-body">Shipment {i + 1}</div>)}</div>
            </ScrollArea>
          </div>
        </div>
        <ResizablePanelGroup orientation="horizontal" className="min-h-[120px] rounded-control shadow-field">
          <ResizablePanel defaultSize={40}><div className="p-3 text-body text-ink-muted">Records</div></ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={60}><div className="p-3 text-body text-ink-muted">Record detail</div></ResizablePanel>
        </ResizablePanelGroup>
      </Section>
      <p className="text-caption text-ink-muted">Not shown: Sidebar (needs a full-page layout), Combobox (Base UI), Direction provider.</p>
      <Toaster position="bottom-right" />
    </div>
  )
}
