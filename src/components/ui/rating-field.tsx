"use client"

import * as React from "react"
import { StarIcon, HeartIcon, ThumbsUpIcon, FlagIcon, CircleIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"

// Rating field. Spec: components/RatingField (MEASURED). 16px icons on a 16px pitch, empty #dadee6,
// filled in the field colour. Max 1-10. Grid 12px, cards 13px (pass size).
// List rows show only the filled stars: pass hideEmpty. Empty ones appear while hovering an editable rating (GUESS).
const icons = { star: StarIcon, heart: HeartIcon, thumbsUp: ThumbsUpIcon, flag: FlagIcon, dot: CircleIcon }
const defaultColors = { star: "#ffba05", heart: "#dc043b", thumbsUp: "#166ee1", flag: "#d54401", dot: "#7c37ef" }

type RatingFieldProps = {
  value: number
  onValueChange?: (v: number) => void
  max?: number
  icon?: keyof typeof icons
  color?: string
  size?: number
  readOnly?: boolean
  /** Leave out the empty icons, as native list rows and read-only cells do. */
  hideEmpty?: boolean
  /** The white field box around the icons on a record page: 32px high, full width. Its shadow stays the same on hover, as natively. */
  boxed?: boolean
  className?: string
  "aria-label"?: string
}

function RatingField({ value, onValueChange, max = 5, icon = "star", color, size = 16, readOnly, hideEmpty, boxed, className, ...props }: RatingFieldProps) {
  const [hover, setHover] = React.useState<number | null>(null)
  const Icon = icons[icon]
  const shown = hover ?? value
  return (
    <div
      role="radiogroup"
      aria-label={props["aria-label"] ?? "Rating"}
      data-slot="rating-field"
      className={cn("inline-flex items-center", boxed && "flex h-8 w-full rounded-control bg-canvas px-2 shadow-field", className)}
      onMouseLeave={() => setHover(null)}
    >
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} of ${max}`}
            disabled={readOnly}
            onMouseEnter={() => !readOnly && setHover(n)}
            onClick={() => onValueChange?.(n === value ? 0 : n)}
            className={cn(
              "grid place-content-center rounded-xs outline-none focus-visible:shadow-focus focus-visible:opacity-100 disabled:cursor-default",
              hideEmpty && n > shown && hover === null && "opacity-0"
            )}
            style={{ width: size, height: size }}
          >
            <Icon size={size} weight="fill" color={n <= shown ? (color ?? defaultColors[icon]) : "#dadee6"} />
          </button>
        )
      })}
    </div>
  )
}

export { RatingField }
