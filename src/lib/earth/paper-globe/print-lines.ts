import {
  ANTARCTIC_CIRCLE_LAT,
  ARCTIC_CIRCLE_LAT,
  TROPIC_CANCER_LAT,
  TROPIC_CAPRICORN_LAT,
} from "@/lib/earth/earth-style"
import type { NamedLineId } from "@/lib/earth/geo-math"
import { INTERNATIONAL_DATE_LINE_PATH } from "@/lib/earth/date-line"
import { NAMED_LINE_ORDER, NAMED_LINE_STYLES } from "@/lib/earth/named-lines"

export type PrintLine = {
  id: NamedLineId
  number: number
  label: string
  color: string
  dash: string | null
  width: number
  points: Array<{ lat: number; lon: number }>
}

const PRINT_STYLE: Record<
  NamedLineId,
  { color: string; dash: string | null; width: number }
> = {
  equator: { color: "#9f1239", dash: null, width: 0.7 },
  "prime-meridian": { color: "#92400e", dash: null, width: 0.55 },
  "tropic-of-cancer": { color: "#c2410c", dash: "1.6 0.8", width: 0.5 },
  "tropic-of-capricorn": {
    color: "#9a3412",
    dash: "2.4 0.7 0.5 0.7",
    width: 0.5,
  },
  "arctic-circle": { color: "#075985", dash: "1.1 0.7", width: 0.5 },
  "antarctic-circle": { color: "#1e3a8a", dash: "2.2 0.6 0.4 0.6", width: 0.5 },
  "international-date-line": { color: "#6b21a8", dash: "0.8 0.7", width: 0.5 },
}

function parallel(lat: number): Array<{ lat: number; lon: number }> {
  const points: Array<{ lat: number; lon: number }> = []
  for (let lon = -180; lon <= 180; lon += 2) points.push({ lat, lon })
  return points
}

function meridian(lon: number): Array<{ lat: number; lon: number }> {
  const points: Array<{ lat: number; lon: number }> = []
  for (let lat = -90; lat <= 90; lat += 2) points.push({ lat, lon })
  return points
}

function pointsFor(id: NamedLineId): Array<{ lat: number; lon: number }> {
  if (id === "equator") return parallel(0)
  if (id === "prime-meridian") return meridian(0)
  if (id === "tropic-of-cancer") return parallel(TROPIC_CANCER_LAT)
  if (id === "tropic-of-capricorn") return parallel(TROPIC_CAPRICORN_LAT)
  if (id === "arctic-circle") return parallel(ARCTIC_CIRCLE_LAT)
  if (id === "antarctic-circle") return parallel(ANTARCTIC_CIRCLE_LAT)
  return INTERNATIONAL_DATE_LINE_PATH
}

export const PRINT_LINES: PrintLine[] = NAMED_LINE_ORDER.map((id, index) => ({
  id,
  number: index + 1,
  label: NAMED_LINE_STYLES[id].label,
  points: pointsFor(id),
  ...PRINT_STYLE[id],
}))
