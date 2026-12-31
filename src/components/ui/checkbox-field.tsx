"use client"

import * as React from "react"
import { CheckIcon, XIcon, StarIcon, HeartIcon, ThumbsUpIcon, FlagIcon, CircleIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Checkbox FIELD as rendered on the native record page. Spec: components/CheckboxField (MEASURED).
// 22x22 white box, 3px radius, soft ring; the field icon (17.6px) shows inside when true.
// NOT the blue form checkbox. Hover = hover ring, focus = blue 1px inset + 1px ring.
// variant="list" is the one in list rows (MEASURED 31 Dec 2026): a 20px circle with a 14px icon, outlined and grey when
// false, filled with the field colour when true.
// Read-only (disabled) = a flat 1px hairline box, not faded.
const icons = { check: CheckIcon, x: XIcon, star: StarIcon, heart: HeartIcon, thumbsUp: ThumbsUpIcon, flag: FlagIcon, dot: CircleIcon }
const defaultColors = { check: "#048a0e", x: "#dc043b", star: "#ffba05", heart: "#dd04a8", thumbsUp: "#166ee1", flag: "#d54401", dot: "#7c37ef" }

type CheckboxFieldProps = Omit<React.ComponentProps<"button">, "onChange"> & {
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
  icon?: keyof typeof icons
  color?: string
  variant?: "field" | "list"
}

function CheckboxField({ checked, onCheckedChange, icon = "check", color, variant = "field", className, style, ...props }: CheckboxFieldProps) {
  const Icon = icons[icon]
  const list = variant === "list"
  const fill = color ?? defaultColors[icon]
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      data-slot="checkbox-field"
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "grid place-content-center bg-canvas outline-none transition-shadow duration-[85ms] ease-in focus-visible:shadow-focus",
        list
          ? "size-5 rounded-full border border-checkbox-outline aria-checked:border-transparent"
          : "size-[22px] rounded-chip shadow-field hover:shadow-field-hover disabled:shadow-[inset_0_0_0_1px_var(--color-hairline)]",
        className
      )}
      style={list && checked ? { backgroundColor: fill, ...style } : style}
      {...props}
    >
      {(checked || list) && (
        <Icon size={list ? 14 : 17.6} weight={icon === "dot" ? "fill" : "bold"} color={!list ? fill : checked ? "#ffffff" : "#616670"} />
      )}
    </button>
  )
}

export { CheckboxField }
