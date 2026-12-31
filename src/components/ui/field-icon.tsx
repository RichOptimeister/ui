"use client"

import * as React from "react"
import {
  AtIcon, BarcodeIcon, CalendarBlankIcon, CaretCircleDownIcon, CheckSquareIcon, ClockIcon, CurrencyDollarSimpleIcon, FileIcon,
  FunctionIcon, HashIcon, LinkSimpleIcon, ListBulletsIcon, ListMagnifyingGlassIcon, ListNumbersIcon, PercentIcon, PhoneIcon, StarIcon,
  TextAlignLeftIcon, TreeStructureIcon, UserIcon,
} from "@phosphor-icons/react"
import type { FieldType } from "../../lib/records"
import { cn } from "../../lib/utils"

// The small icon Airtable shows before a field name: grid headers and the group builder. 16px.
// Airtable's own icon set isn't open, so these are the nearest Phosphor ones; the "A" of a text field is drawn here.
function LetterA(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3.8 12.5 8 3.5l4.2 9M5.2 9.7h5.6" />
    </svg>
  )
}

const icons: Record<FieldType, React.ComponentType<{ className?: string }>> = {
  text: LetterA, longText: TextAlignLeftIcon, email: AtIcon, url: LinkSimpleIcon, phone: PhoneIcon, barcode: BarcodeIcon,
  number: HashIcon, currency: CurrencyDollarSimpleIcon, percent: PercentIcon, rating: StarIcon, duration: ClockIcon, autoNumber: ListNumbersIcon,
  singleSelect: CaretCircleDownIcon, multiSelect: ListBulletsIcon, link: TreeStructureIcon, people: UserIcon, attachment: FileIcon,
  date: CalendarBlankIcon, dateTime: CalendarBlankIcon, checkbox: CheckSquareIcon, formula: FunctionIcon, lookup: ListMagnifyingGlassIcon,
}

function FieldIcon({ type, className }: { type: FieldType; className?: string }) {
  const Icon = icons[type]
  return <Icon aria-hidden className={cn("size-4 shrink-0", className)} />
}

export { FieldIcon }
