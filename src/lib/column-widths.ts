"use client"

import * as React from "react"

export type ColumnWidths = Record<string, number>

// ---------- Widths kept in this browser, shared by everything with the same key ----------
const cache = new Map<string, string | null>()
const listeners = new Set<() => void>()
export function readWidths(key: string): string | null {
  if (!cache.has(key)) {
    let stored: string | null = null
    try { stored = window.localStorage.getItem(key) } catch { /* storage blocked: widths last until the page reloads */ }
    cache.set(key, stored)
  }
  return cache.get(key) ?? null
}
export function writeWidths(key: string, widths: ColumnWidths) {
  const text = JSON.stringify(widths)
  cache.set(key, text)
  try { window.localStorage.setItem(key, text) } catch { /* see above */ }
  listeners.forEach((l) => l())
}
export const subscribeWidths = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export type ColumnWidthProps = {
  /** Remembers dragged widths in this browser under this name. Without it they last until the page reloads. */
  name?: string
  /** Pixels per field id to start with. Together with onWidthsChange you keep the widths yourself. */
  widths?: ColumnWidths
  /** Called when a drag ends and on every arrow key step. */
  onWidthsChange?: (widths: ColumnWidths) => void
}

/**
 * Column widths plus the props for a drag handle. `preview` runs on every move and should write a CSS variable,
 * so long lists don't render again while someone drags.
 */
export function useColumnWidths({ name, widths, onWidthsChange, fallback, limits, preview }: ColumnWidthProps & {
  fallback: (id: string) => number
  limits: (id: string) => [min: number, max: number]
  preview: (id: string, px: number) => void
}) {
  const key = `columns:${name}`
  const [own, setOwn] = React.useState<ColumnWidths>({})
  const text = React.useSyncExternalStore(subscribeWidths, () => (name ? readWidths(key) : null), () => null)
  const stored = React.useMemo<ColumnWidths>(() => {
    try {
      const all = JSON.parse(text ?? "{}") as Record<string, unknown> | null
      return Object.fromEntries(Object.entries(all ?? {}).filter((e): e is [string, number] => typeof e[1] === "number"))
    } catch { return {} }
  }, [text])
  const kept = widths && onWidthsChange ? widths : { ...widths, ...(name ? stored : own) }
  const width = (id: string) => kept[id] ?? fallback(id)
  const drag = React.useRef<{ x: number; start: number; now: number } | null>(null)

  const clamp = (id: string, px: number) => { const [min, max] = limits(id); return Math.round(Math.max(min, Math.min(max, px))) }
  const save = (id: string, px: number) => {
    const next = { ...kept, [id]: px }
    if (!(widths && onWidthsChange)) { if (name) writeWidths(key, next); else setOwn(next) }
    onWidthsChange?.(next)
  }
  const handle = (id: string, label: string) => {
    const end = () => {
      const d = drag.current
      drag.current = null
      if (d && d.now !== d.start) save(id, d.now)
    }
    return {
      role: "separator", tabIndex: 0, "aria-orientation": "vertical", "aria-label": `Resize column ${label}`, "aria-valuenow": width(id),
      onPointerDown: (e: React.PointerEvent) => {
        if (e.button) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, start: width(id), now: width(id) }
      },
      onPointerMove: (e: React.PointerEvent) => {
        const d = drag.current
        if (!d) return
        d.now = clamp(id, d.start + e.clientX - d.x)
        preview(id, d.now)
      },
      onPointerUp: end, onPointerCancel: end,
      onKeyDown: (e: React.KeyboardEvent) => {
        const step = e.key === "ArrowRight" ? 10 : e.key === "ArrowLeft" ? -10 : 0
        if (step) { e.preventDefault(); save(id, clamp(id, width(id) + step)) }
      },
    } as const
  }
  return { width, handle }
}
