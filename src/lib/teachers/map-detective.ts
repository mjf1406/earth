import { geoPath, type GeoProjection } from "d3-geo"

import { continentFacts, formatContinentArea } from "@/lib/earth/continents"
import { projectionFact } from "@/lib/earth/projection-facts"
import { CLASSROOM_PROJECTIONS } from "@/lib/earth/projections"
import {
  formatPieceArea,
  MAT_LAT_MAX,
  MAT_LAT_MIN,
  trueSizePieces,
  type TrueSizePiece,
} from "@/lib/earth/true-size/pieces"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import { fitProjectionToBox, type MapBox } from "@/lib/teachers/worksheet-map"
import type { UnitSystem } from "@/lib/units"

export type DetectiveCompareId = "equal-earth" | "gall-peters"

export const DETECTIVE_COMPARE_ORDER: DetectiveCompareId[] = [
  "equal-earth",
  "gall-peters",
]

export const DETECTIVE_COMPARE_LABELS: Record<DetectiveCompareId, string> = {
  "equal-earth": "Equal Earth",
  "gall-peters": "Gall–Peters",
}

export type DetectiveAnswers = {
  mercatorLooks: string
  compareLooks: string
  reallyBigger: string
  mercatorKeeps: string
  mercatorChanges: string
  compareKeeps: string
  compareChanges: string
  africaArea: string
  greenlandArea: string
}

export function detectivePieces(countries: CountryFeature[]): {
  africa: TrueSizePiece
  greenland: TrueSizePiece
} {
  const pieces = trueSizePieces(countries)
  const africa = pieces.find((piece) => piece.id === "africa")
  const greenland = pieces.find((piece) => piece.id === "greenland")
  if (!africa || !greenland) {
    throw new Error("Could not find Africa or Greenland.")
  }
  return { africa, greenland }
}

export function detectiveProjection(
  id: "mercator" | DetectiveCompareId,
  box: MapBox
): GeoProjection {
  if (id === "mercator") {
    const projection = CLASSROOM_PROJECTIONS.find(
      (item) => item.id === "mercator"
    )
    if (!projection) throw new Error("Missing Mercator projection.")
    return fitProjectionToBox(projection.create(), box, {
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
    })
  }
  const projection = CLASSROOM_PROJECTIONS.find((item) => item.id === id)
  if (!projection) throw new Error(`Missing ${id} projection.`)
  return fitProjectionToBox(projection.create(), box, projection.fitObject)
}

export function detectiveAnswers(
  compare: DetectiveCompareId,
  units: UnitSystem
): DetectiveAnswers {
  const mercator = projectionFact("mercator")
  const other = projectionFact(compare)
  const africa = continentFacts("seven", "africa")
  return {
    mercatorLooks: "They look about the same size.",
    compareLooks: "Africa looks bigger.",
    reallyBigger: "Africa",
    mercatorKeeps: mercator.keeps,
    mercatorChanges: mercator.changes,
    compareKeeps: other.keeps,
    compareChanges: other.changes,
    africaArea: formatContinentArea(africa?.areaMillionKm2 ?? 30.4, units),
    greenlandArea: formatPieceArea(2_200_000, units),
  }
}

export function mapDetectiveLayout(page: PageSize): {
  mercator: MapBox
  compare: MapBox
  questionsTop: number
} {
  const gap = 6
  const questionsHeight = 58
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 6
  const mapBottom = page.heightMm - PAGE_MARGIN_MM - questionsHeight - 6
  const width = (page.widthMm - PAGE_MARGIN_MM * 2 - gap) / 2
  const height = Math.max(36, mapBottom - mapTop)
  return {
    mercator: {
      x: PAGE_MARGIN_MM,
      y: mapTop,
      width,
      height,
    },
    compare: {
      x: PAGE_MARGIN_MM + width + gap,
      y: mapTop,
      width,
      height,
    },
    questionsTop: mapTop + height + 6,
  }
}

export function piecePaths(
  piece: TrueSizePiece,
  projection: GeoProjection
): string[] {
  const path = geoPath(projection)
  const drawn: string[] = []
  for (const polygon of piece.polygons) {
    const d = path({
      type: "Polygon",
      coordinates: [polygon.outer, ...polygon.holes],
    })
    if (d) drawn.push(d)
  }
  return drawn
}
