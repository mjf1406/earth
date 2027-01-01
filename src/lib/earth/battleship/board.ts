import { geoEquirectangular, type GeoProjection } from "d3-geo"

import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"

export type GridStep = 15 | 30
export type AxisLabelMode = "filled" | "blank"

export const MAP_LAT_MIN = -75
export const MAP_LAT_MAX = 75
export const SHIP_LENGTHS = [2, 3, 3, 4] as const
export const FLEET_CROSSINGS = SHIP_LENGTHS.reduce(
  (sum, length) => sum + length,
  0
)

export type MapBox = {
  x: number
  y: number
  width: number
  height: number
}

export type BattleshipLayout = {
  page: PageSize
  theirOcean: MapBox
  myFleet: MapBox
  foldY: number
  gridStepMm: number
  shipWidthsMm: number[]
  shipHeightMm: number
  tokenMm: number
}

const LABEL_BAND_MM = 8
const MAP_TITLE_MM = 5
const LON_LABEL_MM = 6
const FOLD_BAND_MM = 7
const PIECES_TOP_MM = PAGE_MARGIN_MM + HEADING_MM + 4

export function gridLats(step: GridStep): number[] {
  const lats: number[] = []
  for (let lat = -60; lat <= 60; lat += step) lats.push(lat)
  return lats
}

export function gridLons(step: GridStep): number[] {
  const lons: number[] = []
  for (let lon = -180; lon < 180; lon += step) lons.push(lon)
  return lons
}

export function crossingCount(step: GridStep): number {
  return gridLats(step).length * gridLons(step).length
}

export function formatAxisLatitude(lat: number): string {
  if (lat === 0) return "0°"
  return `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`
}

export function formatAxisLongitude(lon: number): string {
  if (lon === 0) return "0°"
  if (Math.abs(lon) === 180) return "180°"
  return `${Math.abs(lon)}°${lon > 0 ? "E" : "W"}`
}

export function battleshipProjection(box: MapBox): GeoProjection {
  return geoEquirectangular()
    .rotate([0, 0])
    .fitExtent(
      [
        [box.x, box.y],
        [box.x + box.width, box.y + box.height],
      ],
      {
        type: "Polygon",
        coordinates: [
          [
            [-180, MAP_LAT_MAX],
            [180, MAP_LAT_MAX],
            [180, MAP_LAT_MIN],
            [-180, MAP_LAT_MIN],
            [-180, MAP_LAT_MAX],
          ],
        ],
      }
    )
    .precision(0.2)
}

export function projectCrossing(
  box: MapBox,
  lat: number,
  lon: number
): { x: number; y: number } {
  const projected = battleshipProjection(box)([lon, lat])
  return { x: projected?.[0] ?? box.x, y: projected?.[1] ?? box.y }
}

function mapHeightFor(page: PageSize, width: number): number {
  const available =
    page.heightMm -
    PAGE_MARGIN_MM * 2 -
    HEADING_MM -
    MAP_TITLE_MM * 2 -
    LON_LABEL_MM * 2 -
    FOLD_BAND_MM
  const byWidth = width * ((MAP_LAT_MAX - MAP_LAT_MIN) / 360)
  return Math.min(byWidth, available / 2)
}

export function layoutBattleship(
  page: PageSize,
  step: GridStep
): BattleshipLayout {
  const maxWidth = page.widthMm - PAGE_MARGIN_MM * 2 - LABEL_BAND_MM
  const height = mapHeightFor(page, maxWidth)
  const width = height * (360 / (MAP_LAT_MAX - MAP_LAT_MIN))
  const x = (page.widthMm - width) / 2
  const theirY = PAGE_MARGIN_MM + HEADING_MM + MAP_TITLE_MM
  const foldY = theirY + height + LON_LABEL_MM + FOLD_BAND_MM / 2
  const fleetY = foldY + FOLD_BAND_MM / 2 + MAP_TITLE_MM
  const theirOcean = { x, y: theirY, width, height }
  const myFleet = { x, y: fleetY, width, height }
  const left = projectCrossing(theirOcean, 0, 0)
  const right = projectCrossing(theirOcean, 0, step)
  const gridStepMm = Math.abs(right.x - left.x)
  const shipHeightMm = Math.max(4.5, gridStepMm * 0.42)
  return {
    page,
    theirOcean,
    myFleet,
    foldY,
    gridStepMm,
    shipWidthsMm: SHIP_LENGTHS.map(
      (length) => (length - 1) * gridStepMm + shipHeightMm
    ),
    shipHeightMm,
    tokenMm: Math.max(3.2, gridStepMm * 0.28),
  }
}

export function layoutFitsPage(layout: BattleshipLayout): boolean {
  const boxes = [layout.theirOcean, layout.myFleet]
  return boxes.every(
    (box) =>
      box.x >= PAGE_MARGIN_MM - 0.2 &&
      box.y >= PAGE_MARGIN_MM - 0.2 &&
      box.x + box.width <= layout.page.widthMm - PAGE_MARGIN_MM + 0.2 &&
      box.y + box.height <= layout.page.heightMm - PAGE_MARGIN_MM + 0.2
  )
}

export function piecesFitPage(layout: BattleshipLayout): boolean {
  const longest = Math.max(...layout.shipWidthsMm)
  const twoFleets = longest * 2 + 16
  const fleetHeight = layout.shipWidthsMm.length * (layout.shipHeightMm + 3) + 8
  return (
    twoFleets <= layout.page.widthMm - PAGE_MARGIN_MM * 2 + 0.2 &&
    PIECES_TOP_MM + fleetHeight + layout.tokenMm * 4 <
      layout.page.heightMm - PAGE_MARGIN_MM
  )
}
