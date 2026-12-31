"use client"

import * as React from "react"
import { ArrowsOutSimpleIcon } from "@phosphor-icons/react"
import { Button } from "./button"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"
import { cn } from "../../lib/utils"

// Spec: components/IconButton. 28px square, 6px radius, 16px icon, ghost background.
// Selected (popover open) keeps the 5% fill: pass data-state="open" or use as a Radix trigger.
// `label` is required: it becomes aria-label and the tooltip.
type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "children" | "size"> & {
  label: string
  icon: React.ReactNode
  size?: "default" | "sm" | "lg"
  showTooltip?: boolean
}

function IconButton({ label, icon, size = "default", variant = "ghost", showTooltip = true, className, ...props }: IconButtonProps) {
  const sizeKey = size === "sm" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"
  const button = (
    <Button aria-label={label} variant={variant} size={sizeKey} className={cn("text-ink-muted hover:text-ink disabled:opacity-40", className)} {...props}>
      {icon}
    </Button>
  )
  if (!showTooltip) return button
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

// The grid row "Expand" control: a 24px bordered (ringed) square with the expand-arrows icon.
function ExpandButton(props: Omit<IconButtonProps, "label" | "icon" | "size" | "variant"> & { label?: string }) {
  return <IconButton label={props.label ?? "Expand"} icon={<ArrowsOutSimpleIcon />} size="sm" variant="secondary" {...props} />
}

export { IconButton, ExpandButton }
