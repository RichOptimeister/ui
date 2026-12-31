/* eslint-disable */
// The theme: colours, type sizes, heights, shadows and motion, as a Tailwind 3 preset. In your tailwind.config.js:
//   presets: [require("./frontend/theme.cjs")]
// Every value here is MEASURED in live Airtable unless a comment says GUESS.

const colors = {
  // Text, backgrounds and lines
  canvas: "#ffffff",
  ink: "#1d1f25",
  "ink-secondary": "#41454d",
  "ink-subtle": "#535965",
  "ink-muted": "#616670",
  "ink-placeholder": "#91959c", // about 3:1 contrast, placeholders only
  "on-dark": "#ffffff",
  hairline: "rgba(0, 0, 0, 0.1)",
  hover: "rgba(0, 0, 0, 0.05)", // row, menu and toolbar hover
  "row-hover": "rgba(0, 0, 0, 0.04)", // list row hover
  "menu-hover": "#f2f2f2",
  "menu-pressed": "#e6e6e6",
  "surface-subtle": "#f6f8fc",
  "stack-header": "#e5e9f0",
  "grid-line": "#d1d1d1",
  "grid-row-rule": "#dde1e3",
  "link-chip": "#e9eef9",
  "link-chip-grid": "#e8ecf8",
  avatar: "#dde1e6",
  collaborator: "#f2f4f8",
  "checkbox-outline": "#91959c",
  "rating-empty": "#dadee6",
  // Actions
  "action-primary": "#1d1f25",
  "action-primary-hover": "#31353e", // GUESS: measured once, role assumed
  focus: "#166ee1",
  danger: "#dc043b",
  "interface-accent": "#01ddd5",
  // Alert bars
  "alert-info": "#166ee1",
  "alert-success": "#1a9b50",
  "alert-warning": "#f5a623",
  "alert-error": "#d54401",
  // Status badges
  "status-draft": "#c4c7cd",
  "status-ready": "#ffe0cc",
  "status-released": "#c4ecff",
  "status-acknowledged": "#cff5d1",
  "status-partial": "#9ae095",
  "status-attention": "#ffba05",
  "status-shipped": "#048a0e",
  "status-delivered": "#006400",
  "status-deferred": "#616670",
  // Charts (series order: blue, yellow, cyan, pink, green, purple)
  "chart-blue": "#4787cd",
  "chart-yellow": "#fac235",
  "chart-cyan": "#46bfdd",
  "chart-pink": "#ec4f76",
  "chart-green": "#6ec764",
  "chart-purple": "#ad7fe1",
}

// Select options: all 40 of Airtable's colours, as bg-choice-blue-light2 and so on. Prefer <ChoicePill color="blueLight2">, which also
// picks the text colour.
const choice = {
  blue: { light2: "#d1e2ff", light1: "#a0c6ff", bright: "#166ee1", dark1: "#0d52ac" },
  cyan: { light2: "#c4ecff", light1: "#88dbff", bright: "#39caff", dark1: "#0f68a2" },
  teal: { light2: "#c1f5f0", light1: "#74ebe1", bright: "#01ddd5", dark1: "#17726e" },
  green: { light2: "#cff5d1", light1: "#9ae095", bright: "#048a0e", dark1: "#006400" },
  yellow: { light2: "#ffeab6", light1: "#ffd66b", bright: "#ffba05", dark1: "#af6002" },
  orange: { light2: "#ffe0cc", light1: "#ffb68e", bright: "#d54401", dark1: "#aa2d00" },
  red: { light2: "#ffd4e0", light1: "#ffa6c1", bright: "#dc043b", dark1: "#b10f41" },
  pink: { light2: "#fad2fc", light1: "#f797ef", bright: "#dd04a8", dark1: "#ab0a83" },
  purple: { light2: "#e0dafd", light1: "#bfaefc", bright: "#7c37ef", dark1: "#6231ae" },
  gray: { light2: "#e5e9f0", light1: "#c4c7cd", bright: "#616670", dark1: "#41454d" },
}

// General names with the same values. Some components use these.
const general = {
  background: colors.canvas,
  foreground: colors.ink,
  card: colors.canvas,
  "card-foreground": colors.ink,
  primary: colors.ink,
  "primary-foreground": colors.canvas,
  secondary: colors.canvas,
  "secondary-foreground": colors.ink,
  muted: colors["surface-subtle"],
  "muted-foreground": colors["ink-muted"],
  accent: colors.hover,
  "accent-foreground": colors.ink,
  destructive: colors.danger,
  border: colors.hairline,
  input: colors.hairline,
  ring: colors.focus,
  "chart-1": colors["chart-blue"],
  "chart-2": colors["chart-yellow"],
  "chart-3": colors["chart-cyan"],
  "chart-4": colors["chart-pink"],
  "chart-5": colors["chart-green"],
  // Sidebar: GUESS. Airtable's own nav is the interface's accent colour; this is the neutral base-sidebar look.
  sidebar: colors.canvas,
  "sidebar-foreground": colors.ink,
  "sidebar-primary": colors.ink,
  "sidebar-primary-foreground": colors.canvas,
  "sidebar-accent": colors.hover,
  "sidebar-accent-foreground": colors.ink,
  "sidebar-border": colors.hairline,
  "sidebar-ring": colors.focus,
}

// Airtable draws outlines with shadows, not with borders.
const shadows = {
  field: "rgba(0,0,0,0.32) 0 0 1px 0, rgba(0,0,0,0.08) 0 0 2px 0, rgba(0,0,0,0.08) 0 1px 3px 0",
  "field-hover": "rgba(0,0,0,0.32) 0 0 1px 0, rgba(0,0,0,0.11) 0 0 3px 0, rgba(0,0,0,0.12) 0 1px 4px 0",
  checkbox: "rgba(0,0,0,0.08) 0 0 2px 0, rgba(0,0,0,0.08) 0 1px 3px 0",
  popover: "rgba(0,0,0,0.24) 0 0 1px 0, rgba(0,0,0,0.08) 0 0 2px 0, rgba(0,0,0,0.08) 0 2px 4px 0",
  "popover-lg": "rgba(0,0,0,0.24) 0 0 1px 0, rgba(0,0,0,0.16) 0 0 2px 0, rgba(0,0,0,0.06) 0 3px 4px 0, rgba(0,0,0,0.06) 0 6px 8px 0, rgba(0,0,0,0.08) 0 12px 16px 0, rgba(0,0,0,0.06) 0 18px 32px 0",
  "card-hover": "rgba(0,0,0,0.48) 0 0 1px 0, rgba(0,0,0,0.08) 0 0 2px 0, rgba(0,0,0,0.12) 0 2px 4px 0, rgba(0,0,0,0.08) 0 2px 8px 0",
  menu: "rgba(0,0,0,0.24) 0 0 1px 0, rgba(0,0,0,0.16) 0 0 2px 0, rgba(0,0,0,0.06) 0 3px 4px 0, rgba(0,0,0,0.06) 0 6px 8px 0, rgba(0,0,0,0.08) 0 12px 16px 0, rgba(0,0,0,0.06) 0 18px 32px 0", // MEASURED on native menus
  panel: "rgba(0,0,0,0.16) 0 4px 24px 0",
  focus: "rgb(22,110,225) 0 0 0 1px inset, rgb(22,110,225) 0 0 0 1px",
  "focus-danger": "rgb(220,4,59) 0 0 0 1px inset, rgb(220,4,59) 0 0 0 1px", // GUESS: the focus ring in danger red
  "selected-cell": "rgb(22,110,225) 0 0 0 2px",
}

const text = (size, lineHeight, fontWeight, letterSpacing) => [size, { lineHeight, ...(fontWeight && { fontWeight }), ...(letterSpacing && { letterSpacing }) }]
const fontSize = {
  caption: text("11px", "18px"),
  axis: text("12px", "18px"),
  body: text("13px", "19.5px"),
  label: text("13px", "15px", "500"),
  subtitle: text("15px", "18.75px"),
  "element-title": text("15px", "18.75px", "500"),
  "card-title": text("16px", "24px", "500"),
  "section-title": text("17px", "25.5px", "675", "-0.16px"),
  "record-title": text("31px", "46.5px", "675", "-0.16px"),
  "record-title-sm": text("21px", "31.5px", "675", "-0.16px"),
  "page-heading": text("31px", "38.75px", "675", "-0.16px"),
  "number-display": text("40px", "40px", "500"),
}

const fonts = {
  sans: "-apple-system, system-ui, 'Segoe UI', Roboto, Oxygen-Sans, Ubuntu, Cantarell, 'Helvetica Neue', sans-serif",
  display: "'Inter Display', 'Inter Variable', Inter, -apple-system, system-ui, sans-serif", // headings
}

const vars = (prefix, values) => Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${prefix}${name}`, value]))
const choiceVars = Object.assign({}, ...Object.entries(choice).map(([hue, tiers]) => vars(`color-choice-${hue}-`, tiers)))

module.exports = {
  theme: {
    extend: {
      colors: { ...colors, choice, ...general },
      fontFamily: fonts,
      fontSize,
      spacing: { pill: "22px", button: "28px", field: "32px", row: "38px", "menu-row": "34px" },
      borderRadius: { chip: "3px", xs: "4px", control: "6px", "pill-sm": "11px" },
      boxShadow: shadows,
      transitionTimingFunction: { airtable: "ease-in" },
      transitionDuration: { 85: "85ms" },
      animation: {
        "popup-in": "popup-in 0.24s cubic-bezier(.34, 1.3, .64, 1)",
        "fade-in": "fade-in 0.1s ease-out",
        "menu-in": "menu-in 0.12s ease-out",
        shimmer: "shimmer 1.2s linear infinite",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
      keyframes: {
        "popup-in": { from: { opacity: "0", transform: "scale(0.96)" }, to: { opacity: "1", transform: "scale(1)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "menu-in": { from: { opacity: "0", transform: "translateY(-4px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        shimmer: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "caret-blink": { "0%, 70%, 100%": { opacity: "1" }, "20%, 50%": { opacity: "0" } },
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"), // animate-in, fade-in-0, zoom-in-95: used by everything that pops up
    ({ addBase }) =>
      addBase({
        ":root": { ...vars("color-", colors), ...choiceVars, "--font-display": fonts.display },
        '[hidden]:where(:not([hidden="until-found"]))': { display: "none !important" }, // also when the element has a class such as flex
        "*": { borderColor: colors.hairline },
        body: {
          background: colors.canvas,
          color: colors.ink,
          fontFamily: fonts.sans,
          fontSize: "13px",
          lineHeight: "19.5px",
          "-webkit-font-smoothing": "auto", // native pages don't use antialiased: it makes 500 look like 400 on macOS
        },
        // Headings are Inter Display. Without that font they fall back to the system font.
        ".text-section-title, .text-record-title, .text-record-title-sm, .text-page-heading": {
          fontFamily: fonts.display,
          fontVariationSettings: '"opsz" 32',
        },
      }),
  ],
}
