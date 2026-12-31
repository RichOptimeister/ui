import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teach tailwind-merge the theme's own names, so `text-body` (a size) and `text-ink` (a colour) don't knock each other out.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { borderRadius: ["chip", "control", "pill-sm"], spacing: ["pill", "button", "field", "row", "menu-row"] },
    classGroups: {
      "font-size": [{
        text: [
          "caption", "axis", "body", "label", "subtitle", "element-title", "card-title",
          "section-title", "record-title", "record-title-sm", "page-heading", "number-display",
        ],
      }],
      shadow: [{
        shadow: [
          "field", "field-hover", "checkbox", "popover", "popover-lg", "card-hover", "menu", "panel",
          "focus", "focus-danger", "selected-cell",
        ],
      }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
