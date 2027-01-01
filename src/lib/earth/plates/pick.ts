import { geoContains } from "d3-geo"

import { latLonToXyz, wrapLongitude, type LatLon } from "@/lib/earth/geo-math"
import type { LonLat } from "@/lib/earth/land"

import type {
  BoundaryKind,
  PlateBoundaries,
  PlatePolygon,
  TectonicPlate,
} from "./types"
import { BOUNDARY_KINDS } from "./types"

export const BOUNDARY_CLICK_DEG = 11
export const ATLANTIC_RIDGE_CLICK_DEG = 10

function polygonFeature(polygon: PlatePolygon) {
  return {
    type: "Polygon" as const,
    coordinates: [polygon.outer, ...polygon.holes],
  }
}

export function plateContains(
  plate: TectonicPlate,
  lon: number,
  lat: number
): boolean {
  const point: [number, number] = [wrapLongitude(lon), lat]
  return plate.polygons.some((polygon) =>
    geoContains(polygonFeature(polygon), point)
  )
}

export function plateAt(
  plates: TectonicPlate[],
  point: LatLon
): TectonicPlate | null {
  const hits = plates.filter((plate) =>
    plateContains(plate, point.lon, point.lat)
  )
  if (hits.length === 0) return null
  if (hits.length === 1) return hits[0]!
  return hits.reduce((smallest, plate) =>
    plate.polygons.length < smallest.polygons.length ? plate : smallest
  )
}

function angularDistanceDeg(a: LatLon, b: LatLon): number {
  const from = latLonToXyz(a.lat, a.lon, 1)
  const to = latLonToXyz(b.lat, b.lon, 1)
  const dot = Math.min(
    1,
    Math.max(-1, from.x * to.x + from.y * to.y + from.z * to.z)
  )
  return (Math.acos(dot) * 180) / Math.PI
}

function pointFromLonLat(pair: LonLat): LatLon {
  return { lon: pair[0], lat: pair[1] }
}

type Closest = { distance: number; point: LatLon }

function closer(best: Closest, point: LatLon, sample: LatLon): Closest {
  const distance = angularDistanceDeg(point, sample)
  return distance < best.distance ? { distance, point: sample } : best
}

function closestOnSegment(point: LatLon, start: LonLat, end: LonLat): Closest {
  const a = pointFromLonLat(start)
  const b = pointFromLonLat(end)
  const ab = angularDistanceDeg(a, b)
  let best: Closest = { distance: angularDistanceDeg(point, a), point: a }
  if (ab < 1e-6) return best

  const samples = Math.max(2, Math.ceil(ab / 0.2))
  best = closer(best, point, b)
  for (let step = 1; step < samples; step += 1) {
    const t = step / samples
    let lonDelta = b.lon - a.lon
    while (lonDelta > 180) lonDelta -= 360
    while (lonDelta < -180) lonDelta += 360
    const sample = {
      lat: a.lat + (b.lat - a.lat) * t,
      lon: wrapLongitude(a.lon + lonDelta * t),
    }
    best = closer(best, point, sample)
  }
  return best
}

function closestOnLines(lines: LonLat[][], point: LatLon): Closest {
  let best: Closest = { distance: Number.POSITIVE_INFINITY, point }
  for (const line of lines) {
    for (let index = 1; index < line.length; index += 1) {
      const next = closestOnSegment(point, line[index - 1]!, line[index]!)
      if (next.distance < best.distance) best = next
    }
  }
  return best
}

export function distanceToBoundariesDeg(
  lines: LonLat[][],
  point: LatLon
): number {
  return closestOnLines(lines, point).distance
}

/** The closest boundary to a click, with the spot on its line. */
export function nearestBoundary(
  boundaries: PlateBoundaries,
  point: LatLon,
  maxDeg = BOUNDARY_CLICK_DEG
): { kind: BoundaryKind; point: LatLon } | null {
  let best: { kind: BoundaryKind; point: LatLon } | null = null
  let bestDistance = maxDeg
  for (const kind of BOUNDARY_KINDS) {
    const closest = closestOnLines(boundaries[kind], point)
    if (closest.distance < bestDistance) {
      bestDistance = closest.distance
      best = { kind, point: closest.point }
    }
  }
  return best
}

export function boundaryNear(
  boundaries: PlateBoundaries,
  point: LatLon,
  maxDeg = BOUNDARY_CLICK_DEG
): BoundaryKind | null {
  return nearestBoundary(boundaries, point, maxDeg)?.kind ?? null
}

export function inAtlanticRidgeRegion(point: LatLon): boolean {
  const lon = wrapLongitude(point.lon)
  return lon >= -55 && lon <= 25 && point.lat >= -60 && point.lat <= 72
}

export function atlanticRidgeNear(
  boundaries: PlateBoundaries,
  point: LatLon,
  maxDeg = ATLANTIC_RIDGE_CLICK_DEG
): boolean {
  if (!inAtlanticRidgeRegion(point)) return false
  return distanceToBoundariesDeg(boundaries.apart, point) <= maxDeg
}
