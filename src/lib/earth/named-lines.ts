import type { NamedLineId } from "./geo-math"
import {
  ANTARCTIC_CIRCLE_LAT,
  ANTARCTIC_CIRCLE_LINE,
  ARCTIC_CIRCLE_LAT,
  ARCTIC_CIRCLE_LINE,
  DATE_LINE,
  EQUATOR_LINE,
  PRIME_MERIDIAN_LINE,
  TROPIC_CANCER_LAT,
  TROPIC_CANCER_LINE,
  TROPIC_CAPRICORN_LAT,
  TROPIC_CAPRICORN_LINE,
} from "./earth-style"

export type NamedLineStyle = {
  id: NamedLineId
  label: string
  color: string
  dashed: boolean
  dashSize: number
  gapSize: number
  legendDashPx: number
  legendGapPx: number
  thick: boolean
}

export const NAMED_LINE_STYLES: Record<NamedLineId, NamedLineStyle> = {
  equator: {
    id: "equator",
    label: "Equator",
    color: EQUATOR_LINE,
    dashed: false,
    dashSize: 0,
    gapSize: 0,
    legendDashPx: 0,
    legendGapPx: 0,
    thick: true,
  },
  "prime-meridian": {
    id: "prime-meridian",
    label: "Prime meridian",
    color: PRIME_MERIDIAN_LINE,
    dashed: false,
    dashSize: 0,
    gapSize: 0,
    legendDashPx: 0,
    legendGapPx: 0,
    thick: true,
  },
  "tropic-of-cancer": {
    id: "tropic-of-cancer",
    label: "Tropic of Cancer",
    color: TROPIC_CANCER_LINE,
    dashed: true,
    dashSize: 0.05,
    gapSize: 0.04,
    legendDashPx: 3,
    legendGapPx: 3,
    thick: false,
  },
  "tropic-of-capricorn": {
    id: "tropic-of-capricorn",
    label: "Tropic of Capricorn",
    color: TROPIC_CAPRICORN_LINE,
    dashed: true,
    dashSize: 0.24,
    gapSize: 0.1,
    legendDashPx: 10,
    legendGapPx: 4,
    thick: false,
  },
  "arctic-circle": {
    id: "arctic-circle",
    label: "Arctic Circle",
    color: ARCTIC_CIRCLE_LINE,
    dashed: true,
    dashSize: 0.08,
    gapSize: 0.05,
    legendDashPx: 4,
    legendGapPx: 3,
    thick: false,
  },
  "antarctic-circle": {
    id: "antarctic-circle",
    label: "Antarctic Circle",
    color: ANTARCTIC_CIRCLE_LINE,
    dashed: true,
    dashSize: 0.16,
    gapSize: 0.08,
    legendDashPx: 7,
    legendGapPx: 4,
    thick: false,
  },
  "international-date-line": {
    id: "international-date-line",
    label: "International Date Line",
    color: DATE_LINE,
    dashed: false,
    dashSize: 0,
    gapSize: 0,
    legendDashPx: 0,
    legendGapPx: 0,
    thick: false,
  },
}

export const NAMED_LINE_ORDER: NamedLineId[] = [
  "equator",
  "prime-meridian",
  "tropic-of-cancer",
  "tropic-of-capricorn",
  "arctic-circle",
  "antarctic-circle",
  "international-date-line",
]

export const NAMED_LINE_FOCUS: Record<
  NamedLineId,
  { lat: number; lon: number }
> = {
  equator: { lat: 0, lon: 20 },
  "prime-meridian": { lat: 18, lon: 0 },
  "tropic-of-cancer": { lat: TROPIC_CANCER_LAT, lon: 20 },
  "tropic-of-capricorn": { lat: TROPIC_CAPRICORN_LAT, lon: 25 },
  "arctic-circle": { lat: ARCTIC_CIRCLE_LAT + 4, lon: -20 },
  "antarctic-circle": { lat: ANTARCTIC_CIRCLE_LAT - 4, lon: 20 },
  "international-date-line": { lat: 0, lon: -160 },
}
