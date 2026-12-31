"use client"

import * as React from "react"
import { ArrowCircleDownIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// The upload box on forms. MEASURED 31 Dec 2026: 64px high white field, "Drop files here or click to browse" in muted 13px text after a
// 16px icon. While files hang over it, it gets the blue ring (GUESS). `onFiles` gets the files; the app does the upload.
function FileDrop({ onFiles, accept, multiple = true, disabled, children = "Drop files here or click to browse", className, id }: {
  onFiles: (files: File[]) => void; accept?: string; multiple?: boolean; disabled?: boolean; children?: React.ReactNode; className?: string; id?: string
}) {
  const [over, setOver] = React.useState(false)
  const give = (list: FileList | null) => { const files = [...(list ?? [])].slice(0, multiple ? undefined : 1); if (files.length) onFiles(files) }
  return (
    <label
      data-slot="file-drop"
      onDragEnter={(e) => e.preventDefault()}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) give(e.dataTransfer.files) }}
      className={cn("flex min-h-16 w-full cursor-pointer items-center justify-center gap-2 rounded-control bg-canvas px-3 text-center text-body text-ink-muted shadow-field transition-shadow duration-[85ms] ease-in hover:shadow-field-hover has-focus-visible:shadow-focus", over && "shadow-focus hover:shadow-focus", disabled && "pointer-events-none opacity-40", className)}
    >
      <ArrowCircleDownIcon aria-hidden className="size-4 shrink-0" />{children}
      <input id={id} type="file" className="sr-only" accept={accept} multiple={multiple} disabled={disabled} onChange={(e) => { give(e.target.files); e.target.value = "" }} />
    </label>
  )
}

export { FileDrop }
