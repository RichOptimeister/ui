import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { cn } from "../../lib/utils"

// View toolbar. Spec: components/ToolbarPopover + custom-elements "List page" (MEASURED).
// Buttons: 28px, 6px radius, 13px, transparent; hover AND open fill rgba(0,0,0,.05) over 0.085s, no shadow.
// Active Group/Sort/Filter show a dark count badge (#31353e fill, white 11px/500, 4px radius, 16.5px high).
// Popovers: six-layer shadow, 6px radius, right edge on the button's right edge, 8px below it (MEASURED 31 Dec 2026).
// Put a FilterBuilder, SortBuilder or GroupBuilder inside with size="auto": they bring their own width and padding.
// Items 34px, 8px padding, 3px radius.

function Toolbar({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="toolbar" data-slot="toolbar" className={cn("flex items-center gap-0.5", className)} {...props} />
}

const ToolbarPopover = PopoverPrimitive.Root

function ToolbarButton({
  className, count, icon, children, ...props
}: React.ComponentProps<"button"> & { count?: number; icon?: React.ReactNode }) {
  return (
    <PopoverPrimitive.Trigger asChild>
      <button
        type="button"
        data-slot="toolbar-button"
        className={cn(
          "inline-flex h-7 items-center gap-1.5 rounded-control px-2 text-body text-ink outline-none",
          "transition-colors duration-[85ms] ease-in hover:bg-hover data-[state=open]:bg-hover focus-visible:shadow-focus",
          "[&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-ink-muted",
          className
        )}
        {...props}
      >
        {icon}
        {children}
        {!!count && (
          <span className="grid h-[16.5px] place-content-center rounded-xs bg-action-primary-hover px-[6.4px] text-[11px] font-medium leading-[16.5px] text-on-dark">{count}</span>
        )}
      </button>
    </PopoverPrimitive.Trigger>
  )
}

function ToolbarPopoverContent({
  className, size = "default", ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & { size?: "default" | "filter" | "filter-wide" | "auto" }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align="end"
        sideOffset={8}
        collisionPadding={8}
        data-slot="toolbar-popover"
        className={cn(
          "z-50 max-h-[min(500px,var(--radix-popover-content-available-height))] max-w-[calc(100vw-16px)] overflow-auto rounded-control bg-canvas text-body text-ink shadow-popover-lg outline-none animate-popup-in",
          size !== "auto" && "p-3",
          size === "default" && "w-[300px]",
          size === "filter" && "w-[332px]",
          size === "filter-wide" && "w-[590px]",
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function ToolbarPopoverTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("border-b border-hairline pb-2 text-label text-ink-muted", className)} {...props} />
}

function ToolbarPopoverItem({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-[34px] w-full items-center gap-2 rounded-chip px-2 text-left text-body outline-none hover:bg-hover focus-visible:bg-hover",
        "[&_svg]:size-4 [&_svg]:text-ink-muted",
        className
      )}
      {...props}
    />
  )
}

// Static filter condition row; for a working one use FilterBuilder. A 30px segmented row (field | operator | value | delete | drag) split by 1px hairlines.
function FilterCondition({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex h-[30px] items-stretch overflow-hidden rounded-chip shadow-field [&>*]:flex [&>*]:items-center [&>*]:px-2 [&>*+*]:border-l [&>*+*]:border-hairline",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { Toolbar, ToolbarPopover, ToolbarButton, ToolbarPopoverContent, ToolbarPopoverTitle, ToolbarPopoverItem, FilterCondition }
