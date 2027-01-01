import {
  geoEqualEarth,
  geoEquirectangular,
  geoPath,
  type GeoProjection,
} from "d3-geo"

import type { LandPolygon } from "@/lib/earth/land"
import {
  svgLandPaths,
  svgLinePath,
  svgPolygonPath,
  svgSpherePath,
  type SvgLandPath,
} from "@/lib/teachers/svg-map"

export type MapBox = {
  x: number
  y: number
  width: number
  height: number
}

export type MapPoint = {
  x: number
  y: number
}

export type WorksheetMapDrawing = {
  projection: GeoProjection
  sphere: string
  land: SvgLandPath[]
  lakes: SvgLandPath[]
}

const SPHERE = { type: "Sphere" as const }

export function fitProjectionToBox(
  projection: GeoProjection,
  box: MapBox,
  fitObject: Parameters<GeoProjection["fitExtent"]>[1] = SPHERE
): GeoProjection {
  return projection
    .fitExtent(
      [
        [box.x, box.y],
        [box.x + box.width, box.y + box.height],
      ],
      fitObject
    )
    .precision(0.2)
}

export function equalEarthProjection(box: MapBox): GeoProjection {
  return fitProjectionToBox(geoEqualEarth(), box)
}

export function equirectangularProjection(
  box: MapBox,
  centerLon = 0
): GeoProjection {
  return fitProjectionToBox(geoEquirectangular().rotate([-centerLon, 0]), box)
}

export function projectLonLat(
  projection: GeoProjection,
  lon: number,
  lat: number
): MapPoint | null {
  const projected = projection([lon, lat])
  if (!projected) return null
  return { x: projected[0], y: projected[1] }
}

export function drawWorksheetMap(
  projection: GeoProjection,
  land: LandPolygon[],
  lakes: LandPolygon[]
): WorksheetMapDrawing {
  return {
    projection,
    sphere: svgSpherePath(projection),
    land: svgLandPaths(projection, land),
    lakes: svgLandPaths(projection, lakes, false),
  }
}

export function linePath(
  projection: GeoProjection,
  points: Array<[number, number]>
): string {
  return svgLinePath(projection, points)
}

export function polygonPath(
  projection: GeoProjection,
  rings: Array<Array<[number, number]>>
): string {
  return svgPolygonPath(projection, rings)
}

export function parallelPoints(
  lat: number,
  stepDeg = 2
): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lon = -180; lon <= 180; lon += stepDeg) points.push([lon, lat])
  return points
}

export function meridianPoints(
  lon: number,
  stepDeg = 2
): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lat = -90; lat <= 90; lat += stepDeg) points.push([lon, lat])
  return points
}

export function pathBounds(d: string): MapBox | null {
  const numbers = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)
  if (!numbers || numbers.length < 2) return null
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    const x = Number(numbers[index])
    const y = Number(numbers[index + 1])
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  if (!Number.isFinite(minX)) return null
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
}

export function boxContains(outer: MapBox, inner: MapBox, pad = 0.6): boolean {
  return (
    inner.x >= outer.x - pad &&
    inner.y >= outer.y - pad &&
    inner.x + inner.width <= outer.x + outer.width + pad &&
    inner.y + inner.height <= outer.y + outer.height + pad
  )
}

export function wrapWorksheetText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text]
  const words = text.split(" ")
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length > maxChars && current) {
      lines.push(current)
      current = word
    } else {
      current = next
    }
  }
  if (current) lines.push(current)
  return lines
}

export function sphereBounds(
  projection: GeoProjection
): [[number, number], [number, number]] {
  return geoPath(projection).bounds(SPHERE)
}
