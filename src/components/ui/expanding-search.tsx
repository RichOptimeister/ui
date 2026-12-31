"use client"

import * as React from "react"
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Page search of an interface list. MEASURED: a 32px magnifier that widens to a 280px field over 0.3s ease-out.
// The X clears and closes, and so does Escape. Next to live Airtable (31 Dec 2026): the X sits on a grey square. Airtable's field
// is 374px where it also holds the "Ask Omni" button, which this one leaves out.
function ExpandingSearch({
  value, onValueChange, placeholder = "Search records", className,
}: { value: string; onValueChange: (value: string) => void; placeholder?: string; className?: string }) {
  const [open, setOpen] = React.useState(!!value)
  const button = React.useRef<HTMLButtonElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const show = () => { setOpen(true); requestAnimationFrame(() => input.current?.focus()) }
  const close = () => { onValueChange(""); setOpen(false); requestAnimationFrame(() => button.current?.focus()) }
  return (
    <div
      role="search"
      data-slot="expanding-search"
      data-state={open ? "open" : "closed"}
      className={cn(
        "flex h-7 shrink-0 items-center overflow-hidden rounded-control transition-[width] duration-300 ease-out",
        open ? "w-[280px] bg-canvas shadow-field focus-within:shadow-focus" : "w-8",
        className
      )}
    >
      <button
        ref={button}
        type="button"
        aria-label={placeholder}
        aria-expanded={open}
        onClick={show}
        className={cn("grid h-7 w-8 shrink-0 place-content-center rounded-control text-ink outline-none", !open && "hover:bg-hover focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset")}
      >
        <MagnifyingGlassIcon className="size-4" />
      </button>
      {open && (
        <>
          <input
            ref={input}
            aria-label={placeholder}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close() } }}
            className="min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-placeholder"
          />
          <button type="button" aria-label="Clear search" onClick={close}
            className="mr-1 grid size-5 shrink-0 place-content-center rounded-control bg-hover text-ink outline-none hover:bg-menu-hover focus-visible:shadow-focus">
            <XIcon className="size-3.5" />
          </button>
        </>
      )}
    </div>
  )
}

export { ExpandingSearch }
