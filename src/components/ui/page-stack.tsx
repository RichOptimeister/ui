"use client"

import * as React from "react"
import { cn } from "../../lib/utils"

// Pages that open over a list and link to each other: list > order > client, and back again.
// Pages lower in the stack stay mounted, so going back shows them as they were: ticks, expanded rows, scroll, focus.
export type PageStackState<T> = {
  pages: T[]
  /** Opens a page on top. A page that is already open lower down is returned to, so A > B > A doesn't pile up. */
  open: (page: T) => void
  back: () => void
  /** Back to the list. */
  close: () => void
  getKey: (page: T) => string
}

/** `getKey` gives each page a unique key, e.g. (p) => `${p.type}:${p.id}`. */
function usePageStack<T>(getKey: (page: T) => string): PageStackState<T> {
  const [pages, setPages] = React.useState<T[]>([])
  return {
    pages,
    getKey,
    open: (page) => setPages((now) => {
      const at = now.findIndex((p) => getKey(p) === getKey(page))
      return at < 0 ? [...now, page] : [...now.slice(0, at), page]
    }),
    back: () => setPages((now) => now.slice(0, -1)),
    close: () => setPages([]),
  }
}

/** Fills its parent, which needs a height. `children` is the page under the stack. */
function PageStack<T>({
  stack, renderPage, className, children,
}: { stack: PageStackState<T>; renderPage: (page: T, below: T | undefined) => React.ReactNode; className?: string; children: React.ReactNode }) {
  const depth = stack.pages.length
  const layers = React.useRef<(HTMLDivElement | null)[]>([])
  // The control last focused in each layer, to return to when that layer is on top again.
  const lastFocus = React.useRef<(HTMLElement | null)[]>([])
  const previous = React.useRef(depth)
  React.useEffect(() => {
    if (previous.current === depth) return
    const goingBack = depth < previous.current
    previous.current = depth
    const target = goingBack ? lastFocus.current[depth] : null
    lastFocus.current.length = depth + 1
    if (target?.isConnected) target.focus({ preventScroll: true })
    else layers.current[depth]?.focus({ preventScroll: true })
  }, [depth])
  const layer = (i: number) => ({
    ref: (el: HTMLDivElement | null) => { layers.current[i] = el },
    tabIndex: -1,
    inert: i < depth,
    onFocusCapture: (e: React.FocusEvent) => { if (e.target !== layers.current[i]) lastFocus.current[i] = e.target as HTMLElement },
  })
  return (
    <div data-slot="page-stack" className={cn("relative h-full w-full overflow-hidden", className)}>
      <div {...layer(0)} className="h-full outline-none">{children}</div>
      {stack.pages.map((page, i) => (
        <div key={stack.getKey(page)} {...layer(i + 1)} className="absolute inset-0 z-10 overflow-auto bg-canvas outline-none">
          {renderPage(page, stack.pages[i - 1])}
        </div>
      ))}
    </div>
  )
}

export { PageStack, usePageStack }
