import {
  geoAzimuthalEqualArea,
  geoMercator,
  geoPath,
  type GeoProjection,
} from "d3-geo"

import { continentShapePolygons } from "@/lib/earth/continent-shapes"
import { continentFacts, formatContinentArea } from "@/lib/earth/continents"
import type { CountryFeature } from "@/lib/earth/countries"
import type { ContinentId } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import {
  coastlinePath,
  largestLandmass,
  largestPolygon,
  ringCentroid,
} from "@/lib/earth/landmass"
import type { UnitSystem } from "@/lib/units"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"

export type PieceId =
  | "africa"
  | "south-america"
  | "europe"
  | "australia"
  | "india"
  | "greenland"
  | "alaska"
  | "mexico"

export type TrueSizePiece = {
  id: PieceId
  label: string
  areaKm2: number
  polygons: LandPolygon[]
}

export type MapBox = {
  x: number
  y: number
  width: number
  height: number
}

export type PackedPiece = TrueSizePiece & {
  path: string
  outline: string
  x: number
  y: number
  width: number
  height: number
}

export const MAT_LAT_MIN = -75
export const MAT_LAT_MAX = 83
export const PIECE_ORDER: PieceId[] = [
  "africa",
  "south-america",
  "europe",
  "australia",
  "india",
  "greenland",
  "alaska",
  "mexico",
]

const PIECE_LABELS: Record<PieceId, string> = {
  africa: "Africa",
  "south-america": "South America",
  europe: "Europe",
  australia: "Australia",
  india: "India",
  greenland: "Greenland",
  alaska: "Alaska",
  mexico: "Mexico",
}

/** Rounded classroom areas for pieces that are not whole continents. */
const PIECE_AREA_KM2: Record<
  Exclude<PieceId, "africa" | "south-america" | "europe" | "australia">,
  number
> = {
  india: 3_300_000,
  greenland: 2_200_000,
  alaska: 1_700_000,
  mexico: 2_000_000,
}

const PACK_GAP_MM = 6
const NAME_BAND_MM = 5
const AREA_BAND_MM = 5
const GUESS_BOX_MM = 32

function countryPolygons(
  countries: CountryFeature[],
  name: string
): LandPolygon[] {
  return countries
    .filter((country) => country.name === name)
    .flatMap((country) => country.polygons)
}

function alaskaPolygons(countries: CountryFeature[]): LandPolygon[] {
  return countryPolygons(countries, "United States of America").filter(
    (polygon) => {
      const [lon, lat] = ringCentroid(polygon.outer)
      return lon < -129 && lat > 51
    }
  )
}

function continentPiecePolygons(
  countries: CountryFeature[],
  continent: ContinentId
): LandPolygon[] {
  return largestLandmass(continentShapePolygons(countries, continent))
}

function namedPiecePolygons(
  countries: CountryFeature[],
  id: PieceId
): LandPolygon[] {
  if (id === "africa") return continentPiecePolygons(countries, "africa")
  if (id === "south-america") {
    return continentPiecePolygons(countries, "south-america")
  }
  if (id === "europe") return continentPiecePolygons(countries, "europe")
  if (id === "australia") return continentPiecePolygons(countries, "australia")
  if (id === "alaska") {
    const largest = largestPolygon(alaskaPolygons(countries))
    return largest ? [largest] : []
  }
  const name =
    id === "india" ? "India" : id === "greenland" ? "Greenland" : "Mexico"
  const largest = largestPolygon(countryPolygons(countries, name))
  return largest ? [largest] : []
}

function pieceAreaKm2(id: PieceId): number {
  if (
    id === "africa" ||
    id === "south-america" ||
    id === "europe" ||
    id === "australia"
  ) {
    return (continentFacts("seven", id)?.areaMillionKm2 ?? 0) * 1_000_000
  }
  return PIECE_AREA_KM2[id]
}

export function trueSizePieces(countries: CountryFeature[]): TrueSizePiece[] {
  return PIECE_ORDER.map((id) => ({
    id,
    label: PIECE_LABELS[id],
    areaKm2: pieceAreaKm2(id),
    polygons: namedPiecePolygons(countries, id),
  })).filter((piece) => piece.polygons.length > 0)
}

export function formatPieceArea(areaKm2: number, units: UnitSystem): string {
  return formatContinentArea(areaKm2 / 1_000_000, units)
}

export function matBox(page: PageSize): MapBox {
  return {
    x: PAGE_MARGIN_MM,
    y: PAGE_MARGIN_MM + HEADING_MM,
    width: page.widthMm - PAGE_MARGIN_MM * 2,
    height: page.heightMm - PAGE_MARGIN_MM * 2 - HEADING_MM - GUESS_BOX_MM,
  }
}

export function mercatorMatProjection(box: MapBox): GeoProjection {
  return geoMercator()
    .fitExtent(
      [
        [box.x, box.y],
        [box.x + box.width, box.y + box.height],
      ],
      {
        type: "Polygon",
        coordinates: [
          [
            [-180, MAT_LAT_MAX],
            [180, MAT_LAT_MAX],
            [180, MAT_LAT_MIN],
            [-180, MAT_LAT_MIN],
            [-180, MAT_LAT_MAX],
          ],
        ],
      }
    )
    .precision(0.2)
}

function pieceCenter(piece: TrueSizePiece): { lon: number; lat: number } {
  const largest = largestPolygon(piece.polygons)
  const ring = largest?.outer ?? []
  const [lon, lat] = ringCentroid(ring)
  return { lon, lat }
}

function shiftPath(d: string, dx: number, dy: number): string {
  return d.replace(
    /(-?\d*\.?\d+(?:e[-+]?\d+)?),(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi,
    (_all, x: string, y: string) =>
      `${(Number(x) - dx).toFixed(2)},${(Number(y) - dy).toFixed(2)}`
  )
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

export function drawPiecePath(
  piece: TrueSizePiece,
  scale: number
): { path: string; outline: string; width: number; height: number } {
  const center = pieceCenter(piece)
  const projection = geoAzimuthalEqualArea()
    .rotate([-center.lon, -center.lat])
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
    path: fills.map((part) => shiftPath(part, minX, minY)).join(" "),
    outline: coastlinePath(piece.polygons, path)
      .map((part) => shiftPath(part, minX, minY))
      .join(" "),
    width,
    height,
  }
}

export function packPieces(
  pieces: TrueSizePiece[],
  page: PageSize,
  scale: number
): PackedPiece[] | null {
  const drawn = pieces.map((piece) => ({
    piece,
    ...drawPiecePath(piece, scale),
  }))
  const packed: PackedPiece[] = []
  let x = PAGE_MARGIN_MM
  let y = PAGE_MARGIN_MM + HEADING_MM + NAME_BAND_MM
  let rowHeight = 0
  const right = page.widthMm - PAGE_MARGIN_MM
  const bottom = page.heightMm - PAGE_MARGIN_MM - 8
  for (const item of drawn) {
    const slotWidth = Math.max(item.width, 28)
    if (x > PAGE_MARGIN_MM && x + slotWidth > right) {
      x = PAGE_MARGIN_MM
      y += rowHeight + PACK_GAP_MM
      rowHeight = 0
    }
    if (
      y + item.height + AREA_BAND_MM > bottom ||
      slotWidth > right - PAGE_MARGIN_MM
    ) {
      return null
    }
    packed.push({
      ...item.piece,
      path: item.path,
      outline: item.outline,
      x,
      y,
      width: item.width,
      height: item.height,
    })
    x += slotWidth + PACK_GAP_MM
    rowHeight = Math.max(rowHeight, item.height + NAME_BAND_MM + AREA_BAND_MM)
  }
  return packed
}

export function piecesOverlap(pieces: PackedPiece[]): boolean {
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

export function matScale(page: PageSize): number {
  return mercatorMatProjection(matBox(page)).scale()
}
