import { geoEquirectangular, type GeoProjection } from "d3-geo"

import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  formatLength,
  type PageSize,
} from "@/lib/teachers/page-size"
import type { UnitSystem } from "@/lib/units"

export type FloorGridId = "18" | "24" | "32" | "72"

export type FloorGrid = {
  id: FloorGridId
  cols: number
  rows: number
  lonSpan: number
  latSpan: number
  label: string
}

export type FloorTile = {
  id: string
  col: number
  row: number
  lonMin: number
  lonMax: number
  latMin: number
  latMax: number
}

export type MapBox = {
  x: number
  y: number
  width: number
  height: number
}

export type FloorLabelCard = {
  kind: "latitude" | "longitude" | "equator" | "prime-meridian"
  text: string
}

export const FLOOR_GRIDS: Record<FloorGridId, FloorGrid> = {
  "18": {
    id: "18",
    cols: 6,
    rows: 3,
    lonSpan: 60,
    latSpan: 60,
    label: "18 tiles",
  },
  "24": {
    id: "24",
    cols: 6,
    rows: 4,
    lonSpan: 60,
    latSpan: 45,
    label: "24 tiles",
  },
  "32": {
    id: "32",
    cols: 8,
    rows: 4,
    lonSpan: 45,
    latSpan: 45,
    label: "32 tiles",
  },
  "72": {
    id: "72",
    cols: 12,
    rows: 6,
    lonSpan: 30,
    latSpan: 30,
    label: "72 tiles",
  },
}

export const FLOOR_GRID_ORDER: FloorGridId[] = ["18", "24", "32", "72"]
export const DEFAULT_FLOOR_GRID: FloorGridId = "24"

const DEG = Math.PI / 180
const FOOTER_MM = 8
const CUT_INSET_MM = 4
const LABEL_CARD_W = 42
const LABEL_CARD_H = 16
const LABEL_GAP = 4

export function formatFloorLatitude(lat: number): string {
  if (lat === 0) return "0°"
  return `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`
}

export function formatFloorLongitude(lon: number): string {
  if (lon === 0) return "0°"
  return `${Math.abs(lon)}°${lon > 0 ? "E" : "W"}`
}

export function tileRangeLabel(tile: FloorTile): string {
  return `${formatFloorLongitude(tile.lonMin)} to ${formatFloorLongitude(tile.lonMax)}, ${formatFloorLatitude(tile.latMax)} to ${formatFloorLatitude(tile.latMin)}`
}

export function floorTiles(grid: FloorGrid): FloorTile[] {
  const tiles: FloorTile[] = []
  for (let row = 0; row < grid.rows; row += 1) {
    const latMax = 90 - row * grid.latSpan
    const latMin = latMax - grid.latSpan
    for (let col = 0; col < grid.cols; col += 1) {
      const lonMin = -180 + col * grid.lonSpan
      const lonMax = lonMin + grid.lonSpan
      tiles.push({
        id: `${col}-${row}`,
        col,
        row,
        lonMin,
        lonMax,
        latMin,
        latMax,
      })
    }
  }
  return tiles
}

export function latitudeBoundaries(grid: FloorGrid): number[] {
  const values: number[] = []
  for (let row = 0; row <= grid.rows; row += 1) {
    values.push(90 - row * grid.latSpan)
  }
  return values
}

export function longitudeBoundaries(grid: FloorGrid): number[] {
  const values: number[] = []
  for (let col = 0; col <= grid.cols; col += 1) {
    values.push(-180 + col * grid.lonSpan)
  }
  return values
}

export function tileContentBox(page: PageSize): MapBox {
  return {
    x: PAGE_MARGIN_MM,
    y: PAGE_MARGIN_MM + HEADING_MM,
    width: page.widthMm - PAGE_MARGIN_MM * 2,
    height: page.heightMm - PAGE_MARGIN_MM * 2 - HEADING_MM - FOOTER_MM,
  }
}

export function tileMapBox(page: PageSize, grid: FloorGrid): MapBox {
  const available = tileContentBox(page)
  const aspect = grid.lonSpan / grid.latSpan
  let width = available.width
  let height = width / aspect
  if (height > available.height) {
    height = available.height
    width = height * aspect
  }
  return {
    x: available.x + (available.width - width) / 2,
    y: available.y + (available.height - height) / 2,
    width,
    height,
  }
}

export function assembledFloorSize(
  grid: FloorGrid,
  page: PageSize
): { widthMm: number; heightMm: number } {
  const tile = tileMapBox(page, grid)
  return {
    widthMm: tile.width * grid.cols,
    heightMm: tile.height * grid.rows,
  }
}

export function formatFloorSize(
  grid: FloorGrid,
  page: PageSize,
  units: UnitSystem
): string {
  const size = assembledFloorSize(grid, page)
  return `${formatLength(size.widthMm, units)} by ${formatLength(size.heightMm, units)}`
}

export function tileProjection(tile: FloorTile, box: MapBox): GeoProjection {
  const centerLon = (tile.lonMin + tile.lonMax) / 2
  const centerLat = (tile.latMin + tile.latMax) / 2
  const scale = box.width / ((tile.lonMax - tile.lonMin) * DEG)
  return geoEquirectangular()
    .center([centerLon, centerLat])
    .scale(scale)
    .translate([box.x + box.width / 2, box.y + box.height / 2])
    .clipExtent([
      [box.x, box.y],
      [box.x + box.width, box.y + box.height],
    ])
    .precision(0.2)
}

export function overviewBox(page: PageSize): MapBox {
  const available = tileContentBox(page)
  const aspect = 2
  let width = available.width
  let height = width / aspect
  if (height > available.height) {
    height = available.height
    width = height * aspect
  }
  return {
    x: available.x + (available.width - width) / 2,
    y: available.y + (available.height - height) / 2,
    width,
    height,
  }
}

export function overviewProjection(box: MapBox): GeoProjection {
  const scale = box.width / (360 * DEG)
  return geoEquirectangular()
    .center([0, 0])
    .scale(scale)
    .translate([box.x + box.width / 2, box.y + box.height / 2])
    .clipExtent([
      [box.x, box.y],
      [box.x + box.width, box.y + box.height],
    ])
    .precision(0.2)
}

export function tileContainsLatitude(tile: FloorTile, lat: number): boolean {
  return lat <= tile.latMax + 1e-9 && lat >= tile.latMin - 1e-9
}

export function tileContainsLongitude(tile: FloorTile, lon: number): boolean {
  return lon >= tile.lonMin - 1e-9 && lon <= tile.lonMax + 1e-9
}

export function parallelSegment(
  tile: FloorTile,
  lat: number,
  stepDeg = 2
): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lon = tile.lonMin; lon < tile.lonMax; lon += stepDeg) {
    points.push([lon, lat])
  }
  points.push([tile.lonMax, lat])
  return points
}

export function meridianSegment(
  tile: FloorTile,
  lon: number,
  stepDeg = 2
): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lat = tile.latMin; lat < tile.latMax; lat += stepDeg) {
    points.push([lon, lat])
  }
  points.push([lon, tile.latMax])
  return points
}

export function cornerLabels(tile: FloorTile): Array<{
  lon: number
  lat: number
  text: string
  anchor: "start" | "end"
  dx: number
  dy: number
}> {
  return [
    {
      lon: tile.lonMin,
      lat: tile.latMax,
      text: `${formatFloorLatitude(tile.latMax)}  ${formatFloorLongitude(tile.lonMin)}`,
      anchor: "start",
      dx: CUT_INSET_MM,
      dy: CUT_INSET_MM + 3,
    },
    {
      lon: tile.lonMax,
      lat: tile.latMax,
      text: `${formatFloorLatitude(tile.latMax)}  ${formatFloorLongitude(tile.lonMax)}`,
      anchor: "end",
      dx: -CUT_INSET_MM,
      dy: CUT_INSET_MM + 3,
    },
    {
      lon: tile.lonMin,
      lat: tile.latMin,
      text: `${formatFloorLatitude(tile.latMin)}  ${formatFloorLongitude(tile.lonMin)}`,
      anchor: "start",
      dx: CUT_INSET_MM,
      dy: -CUT_INSET_MM,
    },
    {
      lon: tile.lonMax,
      lat: tile.latMin,
      text: `${formatFloorLatitude(tile.latMin)}  ${formatFloorLongitude(tile.lonMax)}`,
      anchor: "end",
      dx: -CUT_INSET_MM,
      dy: -CUT_INSET_MM,
    },
  ]
}

export function floorLabelCards(grid: FloorGrid): FloorLabelCard[] {
  const cards: FloorLabelCard[] = []
  for (const lat of latitudeBoundaries(grid)) {
    cards.push({ kind: "latitude", text: formatFloorLatitude(lat) })
  }
  for (const lon of longitudeBoundaries(grid)) {
    cards.push({ kind: "longitude", text: formatFloorLongitude(lon) })
  }
  cards.push({ kind: "equator", text: "Equator" })
  cards.push({ kind: "prime-meridian", text: "Prime Meridian" })
  return cards
}

export function packLabelCards(
  cards: FloorLabelCard[],
  page: PageSize
): Array<FloorLabelCard & { x: number; y: number }>[] {
  const pages: Array<FloorLabelCard & { x: number; y: number }>[] = []
  let current: Array<FloorLabelCard & { x: number; y: number }> = []
  let x = PAGE_MARGIN_MM
  let y = PAGE_MARGIN_MM + HEADING_MM + 4
  const right = page.widthMm - PAGE_MARGIN_MM
  const bottom = page.heightMm - PAGE_MARGIN_MM - FOOTER_MM
  for (const card of cards) {
    if (x > PAGE_MARGIN_MM && x + LABEL_CARD_W > right) {
      x = PAGE_MARGIN_MM
      y += LABEL_CARD_H + LABEL_GAP
    }
    if (y + LABEL_CARD_H > bottom) {
      pages.push(current)
      current = []
      x = PAGE_MARGIN_MM
      y = PAGE_MARGIN_MM + HEADING_MM + 4
    }
    current.push({ ...card, x, y })
    x += LABEL_CARD_W + LABEL_GAP
  }
  if (current.length > 0) pages.push(current)
  return pages
}

export function labelCardSize(): { width: number; height: number } {
  return { width: LABEL_CARD_W, height: LABEL_CARD_H }
}

export function tilesCoverGlobe(grid: FloorGrid): boolean {
  const tiles = floorTiles(grid)
  if (tiles.length !== grid.cols * grid.rows) return false
  const seen = new Set<string>()
  for (const tile of tiles) {
    if (tile.lonMax - tile.lonMin !== grid.lonSpan) return false
    if (tile.latMax - tile.latMin !== grid.latSpan) return false
    const key = `${tile.lonMin},${tile.latMin}`
    if (seen.has(key)) return false
    seen.add(key)
  }
  const first = tiles[0]!
  const last = tiles[tiles.length - 1]!
  return (
    first.lonMin === -180 &&
    first.latMax === 90 &&
    last.lonMax === 180 &&
    last.latMin === -90
  )
}
