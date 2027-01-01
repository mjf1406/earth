import {
  TROPIC_CANCER_LAT,
  TROPIC_CAPRICORN_LAT,
} from "@/lib/earth/earth-style"
import {
  continentForModel,
  DISPLAYED_CONTINENT_LABELS,
  type ContinentModelId,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import {
  OCEAN_LABELS,
  type ContinentId,
  type OceanId,
} from "@/lib/earth/geo-math"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import type { MapBox } from "@/lib/teachers/worksheet-map"

export type CrosserLineId =
  | "equator"
  | "tropic-of-cancer"
  | "tropic-of-capricorn"
  | "prime-meridian"

export type CrosserStop = {
  kind: "continent" | "ocean"
  id: ContinentId | OceanId
}

export type CrosserItem = {
  number: number
  kind: "continent" | "ocean"
  id: DisplayedContinentId | OceanId
  label: string
}

export const CROSSER_LINE_ORDER: CrosserLineId[] = [
  "equator",
  "tropic-of-cancer",
  "tropic-of-capricorn",
  "prime-meridian",
]

export const CROSSER_LINE_LABELS: Record<CrosserLineId, string> = {
  equator: "Equator",
  "tropic-of-cancer": "Tropic of Cancer",
  "tropic-of-capricorn": "Tropic of Capricorn",
  "prime-meridian": "Prime meridian",
}

export const CROSSER_LINE_TOGGLE_LABELS: Record<CrosserLineId, string> = {
  equator: "Equator",
  "tropic-of-cancer": "Cancer",
  "tropic-of-capricorn": "Capricorn",
  "prime-meridian": "Prime",
}

const SEQUENCES: Record<CrosserLineId, CrosserStop[]> = {
  equator: [
    { kind: "ocean", id: "pacific" },
    { kind: "continent", id: "south-america" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "africa" },
    { kind: "ocean", id: "indian" },
    { kind: "continent", id: "asia" },
    { kind: "ocean", id: "pacific" },
  ],
  "tropic-of-cancer": [
    { kind: "ocean", id: "pacific" },
    { kind: "continent", id: "north-america" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "africa" },
    { kind: "ocean", id: "indian" },
    { kind: "continent", id: "asia" },
    { kind: "ocean", id: "indian" },
    { kind: "continent", id: "asia" },
    { kind: "ocean", id: "pacific" },
  ],
  "tropic-of-capricorn": [
    { kind: "ocean", id: "pacific" },
    { kind: "continent", id: "south-america" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "africa" },
    { kind: "ocean", id: "indian" },
    { kind: "continent", id: "africa" },
    { kind: "ocean", id: "indian" },
    { kind: "continent", id: "australia" },
    { kind: "ocean", id: "pacific" },
  ],
  "prime-meridian": [
    { kind: "ocean", id: "arctic" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "europe" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "europe" },
    { kind: "ocean", id: "atlantic" },
    { kind: "continent", id: "africa" },
    { kind: "ocean", id: "atlantic" },
    { kind: "ocean", id: "southern" },
    { kind: "continent", id: "antarctica" },
  ],
}

export function crosserLinePoints(
  line: CrosserLineId
): Array<[number, number]> {
  if (line === "prime-meridian") {
    const points: Array<[number, number]> = []
    for (let lat = 90; lat >= -90; lat -= 2) points.push([0, lat])
    return points
  }
  const lat =
    line === "equator"
      ? 0
      : line === "tropic-of-cancer"
        ? TROPIC_CANCER_LAT
        : TROPIC_CAPRICORN_LAT
  const points: Array<[number, number]> = []
  for (let lon = -180; lon <= 180; lon += 2) points.push([lon, lat])
  return points
}

export function lineCrosserItems(
  line: CrosserLineId,
  model: ContinentModelId
): CrosserItem[] {
  const mapped: Array<{
    kind: "continent" | "ocean"
    id: DisplayedContinentId | OceanId
    label: string
  }> = []
  for (const stop of SEQUENCES[line]) {
    if (stop.kind === "ocean") {
      mapped.push({
        kind: "ocean",
        id: stop.id as OceanId,
        label: OCEAN_LABELS[stop.id as OceanId],
      })
      continue
    }
    const displayed = continentForModel(stop.id as ContinentId, model)
    if (!displayed) continue
    mapped.push({
      kind: "continent",
      id: displayed,
      label: DISPLAYED_CONTINENT_LABELS[displayed],
    })
  }
  const merged: typeof mapped = []
  for (const item of mapped) {
    const last = merged.at(-1)
    if (last && last.kind === item.kind && last.id === item.id) continue
    merged.push(item)
  }
  return merged.map((item, index) => ({
    number: index + 1,
    ...item,
  }))
}

export function lineCrossersLayout(page: PageSize): {
  map: MapBox
  listTop: number
} {
  const listHeight = 52
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 2
  const mapBottom = page.heightMm - PAGE_MARGIN_MM - listHeight - 6
  const width = page.widthMm - PAGE_MARGIN_MM * 2
  const height = Math.min(width * 0.5, Math.max(32, mapBottom - mapTop))
  const fittedWidth = height * 2
  return {
    map: {
      x: (page.widthMm - fittedWidth) / 2,
      y: mapTop,
      width: fittedWidth,
      height,
    },
    listTop: mapTop + height + 6,
  }
}
