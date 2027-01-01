import { geoAzimuthalEqualArea, geoPath } from "d3-geo"

import type { CountryFeature } from "../countries"
import type { LandPolygon, LonLat } from "../land"
import {
  coastlinePath,
  largestLandmass,
  largestPolygon,
  ringCentroid,
} from "../landmass"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "../../teachers/page-size"

export type PangaeaPieceId =
  | "north-america"
  | "greenland"
  | "south-america"
  | "africa"
  | "eurasia"
  | "india"
  | "antarctica"
  | "australia"

export type PangaeaPiece = {
  id: PangaeaPieceId
  label: string
  polygons: LandPolygon[]
}

export type DrawnPiece = PangaeaPiece & {
  path: string
  outline: string
  width: number
  height: number
}

export type PackedPangaeaPiece = DrawnPiece & {
  x: number
  y: number
}

export const PANGAEA_PIECE_ORDER: PangaeaPieceId[] = [
  "north-america",
  "greenland",
  "south-america",
  "africa",
  "eurasia",
  "india",
  "antarctica",
  "australia",
]

const PIECE_LABELS: Record<PangaeaPieceId, string> = {
  "north-america": "North America",
  greenland: "Greenland",
  "south-america": "South America",
  africa: "Africa",
  eurasia: "Eurasia",
  india: "India",
  antarctica: "Antarctica",
  australia: "Australia",
}

const NORTH_AMERICA = new Set(["Canada", "United States of America", "Mexico"])

const ARABIA = new Set([
  "Saudi Arabia",
  "Yemen",
  "Oman",
  "United Arab Emirates",
  "Qatar",
  "Kuwait",
  "Bahrain",
])

const INDIA_NEIGHBORS = new Set([
  "India",
  "Pakistan",
  "Bangladesh",
  "Nepal",
  "Bhutan",
  "Sri Lanka",
])

const PACK_GAP_MM = 6
const NAME_BAND_MM = 6
const FOOTER_MM = 8

function polygonsForNames(
  countries: CountryFeature[],
  names: Set<string>
): LandPolygon[] {
  return countries
    .filter((country) => names.has(country.name))
    .flatMap((country) => country.polygons)
}

function polygonsWhere(
  countries: CountryFeature[],
  keep: (country: CountryFeature) => boolean
): LandPolygon[] {
  return countries.filter(keep).flatMap((country) => country.polygons)
}

function piecePolygons(
  countries: CountryFeature[],
  id: PangaeaPieceId
): LandPolygon[] {
  if (id === "north-america") {
    return largestLandmass(polygonsForNames(countries, NORTH_AMERICA))
  }
  if (id === "greenland") {
    return largestLandmass(polygonsForNames(countries, new Set(["Greenland"])))
  }
  if (id === "south-america") {
    return largestLandmass(
      polygonsWhere(
        countries,
        (country) =>
          country.continent === "south-america" &&
          country.name !== "Falkland Is."
      )
    )
  }
  if (id === "africa") {
    return [
      ...largestLandmass(
        polygonsWhere(
          countries,
          (country) =>
            country.continent === "africa" && country.name !== "Madagascar"
        )
      ),
      ...largestLandmass(polygonsForNames(countries, ARABIA)),
    ]
  }
  if (id === "india") {
    return [
      ...largestLandmass(
        polygonsForNames(
          countries,
          new Set(["India", "Pakistan", "Bangladesh", "Nepal", "Bhutan"])
        )
      ),
      ...largestLandmass(polygonsForNames(countries, new Set(["Sri Lanka"]))),
    ]
  }
  if (id === "antarctica") {
    return largestLandmass(polygonsForNames(countries, new Set(["Antarctica"])))
  }
  if (id === "australia") {
    return largestLandmass(polygonsForNames(countries, new Set(["Australia"])))
  }
  return largestLandmass(
    polygonsWhere(countries, (country) => {
      if (country.continent !== "europe" && country.continent !== "asia") {
        return false
      }
      if (ARABIA.has(country.name) || INDIA_NEIGHBORS.has(country.name)) {
        return false
      }
      return true
    })
  )
}

const URAL_LON = 60

export function isUralSeam(a: LonLat, b: LonLat): boolean {
  return Math.abs(a[0] - URAL_LON) < 0.05 && Math.abs(b[0] - URAL_LON) < 0.05
}

export function pangaeaPieces(countries: CountryFeature[]): PangaeaPiece[] {
  return PANGAEA_PIECE_ORDER.map((id) => ({
    id,
    label: PIECE_LABELS[id],
    polygons: piecePolygons(countries, id),
  })).filter((piece) => piece.polygons.length > 0)
}

function pieceCenter(piece: PangaeaPiece): LonLat {
  const largest = largestPolygon(piece.polygons)
  return ringCentroid(largest?.outer ?? [])
}

function polygonFeature(polygon: LandPolygon) {
  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "Polygon" as const,
      coordinates: [polygon.outer, ...polygon.holes],
    },
  }
}

function shiftPath(d: string, dx: number, dy: number): string {
  return d.replace(
    /(-?\d*\.?\d+(?:e[-+]?\d+)?),(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi,
    (_all, x: string, y: string) =>
      `${(Number(x) - dx).toFixed(2)},${(Number(y) - dy).toFixed(2)}`
  )
}

export function projectOnPangaeaPiece(
  piece: PangaeaPiece,
  lon: number,
  lat: number,
  scale: number
): { x: number; y: number } | null {
  const center = pieceCenter(piece)
  const projection = geoAzimuthalEqualArea()
    .rotate([-center[0], -center[1]])
    .scale(scale)
    .translate([0, 0])
    .precision(0.2)
  const path = geoPath(projection)
  let minX = Infinity
  let minY = Infinity
  for (const polygon of piece.polygons) {
    const bounds = path.bounds(polygonFeature(polygon))
    minX = Math.min(minX, bounds[0][0])
    minY = Math.min(minY, bounds[0][1])
  }
  const point = projection([lon, lat])
  if (!point || !Number.isFinite(minX)) return null
  return { x: point[0] - minX, y: point[1] - minY }
}

export function drawPangaeaPiece(
  piece: PangaeaPiece,
  scale: number
): DrawnPiece {
  const center = pieceCenter(piece)
  const projection = geoAzimuthalEqualArea()
    .rotate([-center[0], -center[1]])
    .scale(scale)
    .translate([0, 0])
    .precision(0.2)
  const path = geoPath(projection)
  const fills: string[] = []
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const polygon of piece.polygons) {
    const feature = polygonFeature(polygon)
    const drawn = path(feature)
    if (!drawn) continue
    fills.push(drawn)
    const bounds = path.bounds(feature)
    minX = Math.min(minX, bounds[0][0])
    minY = Math.min(minY, bounds[0][1])
    maxX = Math.max(maxX, bounds[1][0])
    maxY = Math.max(maxY, bounds[1][1])
  }
  const width = Math.max(maxX - minX, 1)
  const height = Math.max(maxY - minY, 1)
  return {
    ...piece,
    path: fills.map((part) => shiftPath(part, minX, minY)).join(" "),
    outline: coastlinePath(
      piece.polygons,
      path,
      piece.id === "eurasia" ? isUralSeam : undefined
    )
      .map((part) => shiftPath(part, minX, minY))
      .join(" "),
    width,
    height,
  }
}

export function pangaeaPieceScale(
  pieces: PangaeaPiece[],
  page: PageSize
): number {
  const eurasia = pieces.find((piece) => piece.id === "eurasia") ?? pieces[0]
  if (!eurasia) return 40
  const unit = drawPangaeaPiece(eurasia, 1)
  const maxWidth = page.widthMm - PAGE_MARGIN_MM * 2
  const maxHeight =
    page.heightMm - PAGE_MARGIN_MM * 2 - HEADING_MM - NAME_BAND_MM - FOOTER_MM
  return Math.min(maxWidth / unit.width, maxHeight / unit.height) * 0.92
}

export function packPangaeaPages(
  pieces: PangaeaPiece[],
  page: PageSize,
  scale: number
): PackedPangaeaPiece[][] | null {
  const drawn = pieces.map((piece) => drawPangaeaPiece(piece, scale))
  const pages: PackedPangaeaPiece[][] = []
  let current: PackedPangaeaPiece[] = []
  let x = PAGE_MARGIN_MM
  let y = PAGE_MARGIN_MM + HEADING_MM + NAME_BAND_MM
  let rowHeight = 0
  const right = page.widthMm - PAGE_MARGIN_MM
  const bottom = page.heightMm - PAGE_MARGIN_MM - FOOTER_MM

  const startPage = () => {
    if (current.length > 0) pages.push(current)
    current = []
    x = PAGE_MARGIN_MM
    y = PAGE_MARGIN_MM + HEADING_MM + NAME_BAND_MM
    rowHeight = 0
  }

  for (const item of drawn) {
    const slotWidth = Math.max(item.width, 24)
    if (slotWidth > right - PAGE_MARGIN_MM) return null
    if (item.height + NAME_BAND_MM > bottom - (PAGE_MARGIN_MM + HEADING_MM)) {
      return null
    }
    if (x > PAGE_MARGIN_MM && x + slotWidth > right) {
      x = PAGE_MARGIN_MM
      y += rowHeight + PACK_GAP_MM
      rowHeight = 0
    }
    if (y + item.height + NAME_BAND_MM > bottom) {
      startPage()
    }
    current.push({
      ...item,
      x,
      y,
    })
    x += slotWidth + PACK_GAP_MM
    rowHeight = Math.max(rowHeight, item.height + NAME_BAND_MM)
  }
  if (current.length > 0) pages.push(current)
  return pages
}

export function pangaeaPiecesOverlap(pieces: PackedPangaeaPiece[]): boolean {
  for (let i = 0; i < pieces.length; i += 1) {
    const a = pieces[i]!
    for (let j = i + 1; j < pieces.length; j += 1) {
      const b = pieces[j]!
      const separated =
        a.x + a.width <= b.x ||
        b.x + b.width <= a.x ||
        a.y + a.height <= b.y ||
        b.y + b.height <= a.y
      if (!separated) return true
    }
  }
  return false
}
