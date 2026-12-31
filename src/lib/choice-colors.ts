// All 40 Airtable select choice colours, MEASURED (SelectColors spec).
// Text is ink on every Light tier and on cyan/teal/yellow Bright; white everywhere else.

export const choiceHues = ["blue", "cyan", "teal", "green", "yellow", "orange", "red", "pink", "purple", "gray"] as const
export const choiceTiers = ["Light2", "Light1", "Bright", "Dark1"] as const

export type ChoiceHue = (typeof choiceHues)[number]
export type ChoiceTier = (typeof choiceTiers)[number]
export type ChoiceColor = `${ChoiceHue}${ChoiceTier}`

export const choiceColorHex: Record<ChoiceColor, string> = {
  blueLight2: "#d1e2ff", blueLight1: "#a0c6ff", blueBright: "#166ee1", blueDark1: "#0d52ac",
  cyanLight2: "#c4ecff", cyanLight1: "#88dbff", cyanBright: "#39caff", cyanDark1: "#0f68a2",
  tealLight2: "#c1f5f0", tealLight1: "#74ebe1", tealBright: "#01ddd5", tealDark1: "#17726e",
  greenLight2: "#cff5d1", greenLight1: "#9ae095", greenBright: "#048a0e", greenDark1: "#006400",
  yellowLight2: "#ffeab6", yellowLight1: "#ffd66b", yellowBright: "#ffba05", yellowDark1: "#af6002",
  orangeLight2: "#ffe0cc", orangeLight1: "#ffb68e", orangeBright: "#d54401", orangeDark1: "#aa2d00",
  redLight2: "#ffd4e0", redLight1: "#ffa6c1", redBright: "#dc043b", redDark1: "#b10f41",
  pinkLight2: "#fad2fc", pinkLight1: "#f797ef", pinkBright: "#dd04a8", pinkDark1: "#ab0a83",
  purpleLight2: "#e0dafd", purpleLight1: "#bfaefc", purpleBright: "#7c37ef", purpleDark1: "#6231ae",
  grayLight2: "#e5e9f0", grayLight1: "#c4c7cd", grayBright: "#616670", grayDark1: "#41454d",
}

const inkOnBright = new Set<ChoiceColor>(["cyanBright", "tealBright", "yellowBright"])

export function choiceTextColor(color: ChoiceColor): string {
  if (color.endsWith("Light2") || color.endsWith("Light1") || inkOnBright.has(color)) return "#1d1f25"
  return "#ffffff"
}

export const chartSeries = ["#4787cd", "#fac235", "#46bfdd", "#ec4f76", "#6ec764", "#ad7fe1"] as const
