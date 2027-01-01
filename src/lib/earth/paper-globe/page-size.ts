import type { UnitSystem } from "@/lib/units"

export type PagePresetId = "letter" | "a4" | "a3" | "custom"

export type PageSize = {
  widthMm: number
  heightMm: number
}

export const PAGE_MARGIN_MM = 10
export const HEADING_MM = 14
export const LABEL_LIST_MM = 45
export const CUSTOM_MIN_SHORT_MM = 148
export const CUSTOM_MAX_LONG_MM = 1200
export const MM_PER_INCH = 25.4

export const PAGE_PRESETS: Record<
  Exclude<PagePresetId, "custom">,
  PageSize & { label: string }
> = {
  letter: { label: "Letter", widthMm: 279.4, heightMm: 215.9 },
  a4: { label: "A4", widthMm: 297, heightMm: 210 },
  a3: { label: "A3", widthMm: 420, heightMm: 297 },
}

export function defaultPagePreset(
  units: UnitSystem
): Exclude<PagePresetId, "custom"> {
  return units === "imperial" ? "letter" : "a4"
}

export function inchesToMm(inches: number): number {
  return inches * MM_PER_INCH
}

export function mmToInches(mm: number): number {
  return mm / MM_PER_INCH
}

export function customPageError(
  widthMm: number,
  heightMm: number
): string | null {
  if (!Number.isFinite(widthMm) || !Number.isFinite(heightMm)) {
    return "Enter a width and height."
  }
  if (widthMm <= 0 || heightMm <= 0) {
    return "Width and height must be greater than zero."
  }
  const shortSide = Math.min(widthMm, heightMm)
  const longSide = Math.max(widthMm, heightMm)
  if (shortSide < CUSTOM_MIN_SHORT_MM) {
    return `The short side must be at least ${CUSTOM_MIN_SHORT_MM} mm.`
  }
  if (longSide > CUSTOM_MAX_LONG_MM) {
    return `The long side must be at most ${CUSTOM_MAX_LONG_MM} mm.`
  }
  return null
}

export function printableArea(page: PageSize): PageSize {
  return {
    widthMm: page.widthMm - PAGE_MARGIN_MM * 2,
    heightMm: page.heightMm - PAGE_MARGIN_MM * 2 - HEADING_MM - LABEL_LIST_MM,
  }
}

export function formatLength(mm: number, units: UnitSystem): string {
  if (units === "imperial") {
    return `${mmToInches(mm).toFixed(1)} in`
  }
  return `${Math.round(mm)} mm`
}

export const SCALE_BAR_MM = 50
export const SCALE_BAR_IN = 2

export function scaleBar(units: UnitSystem): {
  lengthMm: number
  label: string
} {
  if (units === "imperial") {
    return { lengthMm: inchesToMm(SCALE_BAR_IN), label: `${SCALE_BAR_IN} in` }
  }
  return { lengthMm: SCALE_BAR_MM, label: `${SCALE_BAR_MM} mm` }
}
