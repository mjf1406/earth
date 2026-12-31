import type { HemisphereId } from "./geo-math"

export type EarthHalfId = "top" | "bottom" | "left" | "right"

export type HalfShape =
  | "triangle-up"
  | "triangle-down"
  | "triangle-left"
  | "triangle-right"

export type HalfMarkStyle = {
  id: EarthHalfId
  label: string
  color: string
  tint: number
  shape: HalfShape
  point: { lat: number; lon: number }
}

/** Okabe-Ito orange and near-white: distinct in normal vision and every common color deficiency. */
export const HALF_MARK_ORANGE = "#E69F00"
export const HALF_MARK_WHITE = "#F8FAFC"

export const HALF_MARKS: Record<EarthHalfId, HalfMarkStyle> = {
  top: {
    id: "top",
    label: "top half",
    color: HALF_MARK_ORANGE,
    tint: 0xe69f00,
    shape: "triangle-up",
    point: { lat: 38, lon: -90 },
  },
  bottom: {
    id: "bottom",
    label: "bottom half",
    color: HALF_MARK_WHITE,
    tint: 0xf8fafc,
    shape: "triangle-down",
    point: { lat: -22, lon: -58 },
  },
  left: {
    id: "left",
    label: "left half",
    color: HALF_MARK_ORANGE,
    tint: 0xe69f00,
    shape: "triangle-left",
    point: { lat: 10, lon: -40 },
  },
  right: {
    id: "right",
    label: "right half",
    color: HALF_MARK_WHITE,
    tint: 0xf8fafc,
    shape: "triangle-right",
    point: { lat: 10, lon: 28 },
  },
}

export const HALF_MARK_PAIRS = {
  "top-bottom": [HALF_MARKS.top, HALF_MARKS.bottom],
  "left-right": [HALF_MARKS.left, HALF_MARKS.right],
} as const

export function halfTintColors(pair: keyof typeof HALF_MARK_PAIRS): {
  north?: number
  south?: number
  east?: number
  west?: number
} {
  if (pair === "top-bottom") {
    return { north: HALF_MARKS.top.tint, south: HALF_MARKS.bottom.tint }
  }
  return { west: HALF_MARKS.left.tint, east: HALF_MARKS.right.tint }
}

export const HEMISPHERE_HALF: Record<HemisphereId, EarthHalfId> = {
  north: "top",
  south: "bottom",
  west: "left",
  east: "right",
}

export function globeHalfMarks(pair: keyof typeof HALF_MARK_PAIRS) {
  return HALF_MARK_PAIRS[pair].map((mark) => ({
    id: mark.id,
    lat: mark.point.lat,
    lon: mark.point.lon,
    shape: mark.shape,
    color: mark.color,
  }))
}
