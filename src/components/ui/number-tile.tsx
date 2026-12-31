import * as React from "react"
import { Card } from "./card"
import { choiceColorHex, choiceTextColor, type ChoiceColor } from "../../lib/choice-colors"
import { cn } from "../../lib/utils"

// Number element of a dashboard. MEASURED 31 Dec 2026: 111px high card, 18px 24px inside, 15px/500 label, an optional 11px description
// right under it, then the value at 40px/500 with its unit (€, %) at 26px. All in #41454d. No hover state.
type NumberTileProps = Omit<React.ComponentProps<"div">, "prefix"> & {
  label: React.ReactNode
  value: React.ReactNode
  /** Small units before and after the value: "€", "%". */
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  description?: React.ReactNode
  /** Small square before the label, to match a colour in a chart or progress bar. */
  swatch?: ChoiceColor
  /** Fills the whole tile, like Airtable's coloured Number element. */
  color?: ChoiceColor
}

function NumberTile({ label, value, prefix, suffix, description, swatch, color, className, style, ...props }: NumberTileProps) {
  return (
    <Card data-slot="number-tile" className={cn("flex min-h-[111px] flex-col px-6 py-[18px]", !color && "text-ink-secondary", className)}
      style={color ? { backgroundColor: choiceColorHex[color], color: choiceTextColor(color), ...style } : style} {...props}>
      <div className={cn("flex items-center gap-2 text-element-title")}>
        {swatch && <span aria-hidden className="size-3 shrink-0 rounded-chip" style={{ background: choiceColorHex[swatch] }} />}
        {label}
      </div>
      {description && <div className={cn("text-[11px] leading-[16.5px]", !color && "text-ink-muted")}>{description}</div>}
      <div className={cn("text-number-display", !description && "mt-2")}>
        {prefix && <span className="text-[26px]">{prefix}</span>}{value}{suffix && <span className="text-[26px]">{suffix}</span>}
      </div>
    </Card>
  )
}

export { NumberTile }
