import {
  continentForModel,
  continentsInModel,
  DISPLAYED_CONTINENT_CENTERS,
  DISPLAYED_CONTINENT_LABELS,
  type ContinentModelId,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import { countryAt, type CountryFeature } from "@/lib/earth/countries"
import {
  OCEAN_CENTERS,
  OCEAN_IDS,
  OCEAN_LABELS,
  wrapLongitude,
  type LatLon,
  type OceanId,
} from "@/lib/earth/geo-math"
import {
  classroomOceanDividerLines,
  classroomOceanRings,
  type OceanLonLat,
} from "@/lib/earth/oceans"
import { pointInPolygons, type LandPolygon } from "@/lib/earth/land"
import { oceanFromLatLon } from "@/lib/earth/oceans"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import type { MapBox } from "@/lib/teachers/worksheet-map"

export type LabelStyle = "numbers" | "write"
export type MapStyle = "filled" | "outline"
export type ColorKeyMode = "assigned" | "choose"

export type ColorSwatch = {
  name: string
  fill: string
}

export type LabelItem = {
  id: string
  kind: "continent" | "ocean"
  label: string
  number: number
  anchor: LatLon
}

export type BoundarySegment = {
  a: LatLon
  b: LatLon
}

/** Common marker and colored-pencil names. White is omitted so coloring shows on paper. */
export const CONTINENT_COLOR: Record<DisplayedContinentId, ColorSwatch> = {
  africa: { name: "green", fill: "#16a34a" },
  antarctica: { name: "gray", fill: "#6b7280" },
  asia: { name: "blue", fill: "#2563eb" },
  australia: { name: "purple", fill: "#7c3aed" },
  europe: { name: "yellow", fill: "#eab308" },
  "north-america": { name: "red", fill: "#dc2626" },
  "south-america": { name: "orange", fill: "#ea580c" },
  eurasia: { name: "blue", fill: "#2563eb" },
  americas: { name: "red", fill: "#dc2626" },
  america: { name: "red", fill: "#dc2626" },
  oceania: { name: "purple", fill: "#7c3aed" },
  "afro-eurasia": { name: "green", fill: "#16a34a" },
}

export const OCEAN_COLOR: Record<OceanId, ColorSwatch> = {
  pacific: { name: "teal", fill: "#0d9488" },
  atlantic: { name: "pink", fill: "#db2777" },
  indian: { name: "brown", fill: "#92400e" },
  southern: { name: "black", fill: "#1f2933" },
  arctic: { name: "peach", fill: "#fdba74" },
}

export const CONTINENT_TINT: Record<DisplayedContinentId, string> = {
  africa: "#f6d7b0",
  antarctica: "#e8f4fc",
  asia: "#f6e3a8",
  australia: "#c9ead8",
  europe: "#c9ddf2",
  "north-america": "#f3d0e0",
  "south-america": "#cfe8f6",
  eurasia: "#f3efb8",
  americas: "#e4c6d4",
  america: "#d4cce8",
  oceania: "#c5e6e1",
  "afro-eurasia": "#cfe3c8",
}

const SAMPLE_STEP_DEG = 0.8
const OFFSET_DEG = 0.28
const INDEX_CELL_DEG = 4

type CountryIndex = {
  countries: CountryFeature[]
  cells: Map<string, number[]>
}

export function labelingItems(options: {
  includeContinents: boolean
  includeOceans: boolean
  model: ContinentModelId
  countries: CountryFeature[]
  land: LandPolygon[]
  lakes: LandPolygon[]
}): LabelItem[] {
  const items: LabelItem[] = []
  if (options.includeContinents) {
    const index = buildCountryIndex(options.countries)
    for (const id of continentsInModel(options.model)) {
      items.push({
        id,
        kind: "continent",
        label: DISPLAYED_CONTINENT_LABELS[id],
        number: items.length + 1,
        anchor: placeContinentAnchor(
          id,
          options.model,
          index,
          DISPLAYED_CONTINENT_CENTERS[id]
        ),
      })
    }
  }
  if (options.includeOceans) {
    for (const id of OCEAN_IDS) {
      items.push({
        id,
        kind: "ocean",
        label: OCEAN_LABELS[id],
        number: items.length + 1,
        anchor: placeOceanAnchor(id, options.land, options.lakes),
      })
    }
  }
  return items
}

export function continentBoundarySegments(
  countries: CountryFeature[],
  model: ContinentModelId
): BoundarySegment[] {
  const segments: BoundarySegment[] = []
  const index = buildCountryIndex(countries)
  for (const country of countries) {
    if (!country.continent) continue
    const group = continentForModel(country.continent, model)
    if (!group) continue
    for (const polygon of country.polygons) {
      collectBoundaryEdges(polygon.outer, index, model, segments)
      for (const hole of polygon.holes) {
        collectBoundaryEdges(hole, index, model, segments)
      }
    }
  }
  return segments
}

export function countriesInGroup(
  countries: CountryFeature[],
  model: ContinentModelId,
  id: DisplayedContinentId
): CountryFeature[] {
  return countries.filter((country) => {
    if (!country.continent) return false
    return continentForModel(country.continent, model) === id
  })
}

export function colorForItem(item: LabelItem): ColorSwatch {
  if (item.kind === "ocean") {
    return OCEAN_COLOR[item.id as OceanId]
  }
  return CONTINENT_COLOR[item.id as DisplayedContinentId]
}

export function oceanDividerLines(): OceanLonLat[][] {
  return classroomOceanDividerLines()
}

export function oceanFillRings(): Record<OceanId, OceanLonLat[][]> {
  return classroomOceanRings()
}

export function continentsOceansLayout(
  page: PageSize,
  options: { outline?: boolean } = {}
): {
  map: MapBox
  listTop: number
  colorKeyTop: number | null
} {
  const listHeight = 42
  const colorKeyHeight = options.outline ? 24 : 0
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 2
  const mapBottom =
    page.heightMm - PAGE_MARGIN_MM - listHeight - colorKeyHeight - 6
  const colorKeyTop = options.outline ? mapBottom + 4 : null
  return {
    map: {
      x: PAGE_MARGIN_MM,
      y: mapTop,
      width: page.widthMm - PAGE_MARGIN_MM * 2,
      height: Math.max(36, mapBottom - mapTop),
    },
    listTop: options.outline ? mapBottom + 4 + colorKeyHeight : mapBottom + 4,
    colorKeyTop,
  }
}

function collectBoundaryEdges(
  ring: Array<[number, number]>,
  index: CountryIndex,
  model: ContinentModelId,
  segments: BoundarySegment[]
) {
  if (ring.length < 2) return
  for (let edge = 0; edge < ring.length - 1; edge += 1) {
    const start = ring[edge]!
    const end = ring[edge + 1]!
    const length = Math.hypot(end[0] - start[0], end[1] - start[1])
    const steps = Math.max(1, Math.ceil(length / SAMPLE_STEP_DEG))
    for (let step = 0; step < steps; step += 1) {
      const t0 = step / steps
      const t1 = (step + 1) / steps
      const a = lerp(start, end, t0)
      const b = lerp(start, end, t1)
      if (isContinentBoundary(a, b, index, model)) {
        segments.push({
          a: { lon: a[0], lat: a[1] },
          b: { lon: b[0], lat: b[1] },
        })
      }
    }
  }
}

function isContinentBoundary(
  start: [number, number],
  end: [number, number],
  index: CountryIndex,
  model: ContinentModelId
): boolean {
  const midLon = (start[0] + end[0]) / 2
  const midLat = (start[1] + end[1]) / 2
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const length = Math.hypot(dx, dy) || 1
  const ox = (-dy / length) * OFFSET_DEG
  const oy = (dx / length) * OFFSET_DEG
  const left = groupAt(index, model, midLon + ox, midLat + oy)
  const right = groupAt(index, model, midLon - ox, midLat - oy)
  return left != null && right != null && left !== right
}

function groupAt(
  index: CountryIndex,
  model: ContinentModelId,
  lon: number,
  lat: number
): DisplayedContinentId | null {
  const country = countryAtIndex(index, {
    lon: wrapLongitude(lon),
    lat,
  })
  if (!country?.continent) return null
  return continentForModel(country.continent, model)
}

function buildCountryIndex(countries: CountryFeature[]): CountryIndex {
  const cells = new Map<string, number[]>()
  countries.forEach((country, countryIndex) => {
    let minLon = Infinity
    let maxLon = -Infinity
    let minLat = Infinity
    let maxLat = -Infinity
    for (const ring of country.rings) {
      for (const [lon, lat] of ring) {
        minLon = Math.min(minLon, lon)
        maxLon = Math.max(maxLon, lon)
        minLat = Math.min(minLat, lat)
        maxLat = Math.max(maxLat, lat)
      }
    }
    if (!Number.isFinite(minLon)) return
    const lon0 = Math.floor((minLon + 180) / INDEX_CELL_DEG)
    const lon1 = Math.floor((maxLon + 180) / INDEX_CELL_DEG)
    const lat0 = Math.floor((minLat + 90) / INDEX_CELL_DEG)
    const lat1 = Math.floor((maxLat + 90) / INDEX_CELL_DEG)
    for (let lonCell = lon0; lonCell <= lon1; lonCell += 1) {
      for (let latCell = lat0; latCell <= lat1; latCell += 1) {
        const key = `${lonCell}:${latCell}`
        const list = cells.get(key)
        if (list) list.push(countryIndex)
        else cells.set(key, [countryIndex])
      }
    }
  })
  return { countries, cells }
}

function countryAtIndex(
  index: CountryIndex,
  point: LatLon
): CountryFeature | null {
  const lonCell = Math.floor((point.lon + 180) / INDEX_CELL_DEG)
  const latCell = Math.floor((point.lat + 90) / INDEX_CELL_DEG)
  const candidates = index.cells.get(`${lonCell}:${latCell}`) ?? []
  for (const countryIndex of candidates) {
    const country = index.countries[countryIndex]
    if (!country) continue
    if (countryAt([country], point)) return country
  }
  return null
}

function placeContinentAnchor(
  id: DisplayedContinentId,
  model: ContinentModelId,
  index: CountryIndex,
  preferred: LatLon
): LatLon {
  if (onContinent(index, model, id, preferred)) return preferred
  return (
    searchAnchor(preferred, (point) => onContinent(index, model, id, point)) ??
    preferred
  )
}

function placeOceanAnchor(
  id: OceanId,
  land: LandPolygon[],
  lakes: LandPolygon[]
): LatLon {
  const preferred = OCEAN_CENTERS[id]
  if (onOcean(land, lakes, id, preferred)) return preferred
  return (
    searchAnchor(preferred, (point) => onOcean(land, lakes, id, point)) ??
    preferred
  )
}

function onContinent(
  index: CountryIndex,
  model: ContinentModelId,
  id: DisplayedContinentId,
  point: LatLon
): boolean {
  return groupAt(index, model, point.lon, point.lat) === id
}

function onOcean(
  land: LandPolygon[],
  lakes: LandPolygon[],
  id: OceanId,
  point: LatLon
): boolean {
  if (pointInPolygons(land, point.lon, point.lat)) return false
  if (pointInPolygons(lakes, point.lon, point.lat)) return false
  return oceanFromLatLon(point.lat, point.lon) === id
}

function searchAnchor(
  preferred: LatLon,
  predicate: (point: LatLon) => boolean
): LatLon | null {
  for (let radius = 1; radius <= 18; radius += 1) {
    for (let step = 0; step < 16; step += 1) {
      const angle = (step / 16) * Math.PI * 2
      const point = {
        lat: preferred.lat + Math.sin(angle) * radius,
        lon: wrapLongitude(preferred.lon + Math.cos(angle) * radius),
      }
      if (point.lat > 85 || point.lat < -85) continue
      if (predicate(point)) return point
    }
  }
  return null
}

function lerp(
  start: [number, number],
  end: [number, number],
  t: number
): [number, number] {
  return [
    start[0] + (end[0] - start[0]) * t,
    start[1] + (end[1] - start[1]) * t,
  ]
}
