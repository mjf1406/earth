import { latLonToXyz, type LatLon } from "@/lib/earth/geo-math"

import { atlanticRidgeNear, nearestBoundary, plateAt } from "./pick"
import { seafloorAgeAt, type SeafloorAgeGrid } from "./seafloor-age"
import type { BoundaryKind, PlateBoundaries, TectonicPlate } from "./types"
import { VOLCANOES } from "./volcanoes"

export const PLACE_CLICK_DEG = 12
export const HAWAII_CLICK_DEG = 8
export const YOUNG_FLOOR_MAX_MA = 20
export const OLD_FLOOR_MIN_MA = 80

export const HAWAII: LatLon = { lat: 19.5, lon: -155.5 }
export const HIMALAYAS: LatLon = { lat: 28, lon: 84 }
export const MARIANA_TRENCH: LatLon = { lat: 11.3, lon: 142.2 }
export const RING_OF_FIRE_FOCUS: LatLon = { lat: 10, lon: -160 }

function angularDistanceDeg(a: LatLon, b: LatLon): number {
  const from = latLonToXyz(a.lat, a.lon, 1)
  const to = latLonToXyz(b.lat, b.lon, 1)
  const dot = Math.min(
    1,
    Math.max(-1, from.x * to.x + from.y * to.y + from.z * to.z)
  )
  return (Math.acos(dot) * 180) / Math.PI
}

export function nearPlace(
  point: LatLon,
  place: LatLon,
  maxDeg = PLACE_CLICK_DEG
): boolean {
  return angularDistanceDeg(point, place) <= maxDeg
}

export function hawaiiNear(point: LatLon): boolean {
  return nearPlace(point, HAWAII, HAWAII_CLICK_DEG)
}

export function himalayasNear(point: LatLon): boolean {
  return nearPlace(point, HIMALAYAS)
}

export function marianaTrenchNear(point: LatLon): boolean {
  return nearPlace(point, MARIANA_TRENCH)
}

/** True when a click sits on the Pacific belt of diving-plate edges. */
export function ringOfFireNear(
  boundaries: PlateBoundaries,
  point: LatLon
): boolean {
  const hit = nearestBoundary(boundaries, point, 14)
  if (!hit || hit.kind !== "together") return false
  const lon = point.lon
  const aroundPacific =
    lon <= -70 || lon >= 120 || (point.lat > 40 && lon > 140)
  return aroundPacific
}

export function youngFloorNear(grid: SeafloorAgeGrid, point: LatLon): boolean {
  const age = seafloorAgeAt(grid, point.lat, point.lon)
  return age != null && age <= YOUNG_FLOOR_MAX_MA
}

export function oldFloorNear(grid: SeafloorAgeGrid, point: LatLon): boolean {
  const age = seafloorAgeAt(grid, point.lat, point.lon)
  return age != null && age >= OLD_FLOOR_MIN_MA
}

export function volcanoNear(point: LatLon, maxDeg = 6) {
  let nearest: (typeof VOLCANOES)[number] | null = null
  let nearestDeg = maxDeg
  for (const volcano of VOLCANOES) {
    const distance = angularDistanceDeg(point, volcano)
    if (distance <= nearestDeg) {
      nearest = volcano
      nearestDeg = distance
    }
  }
  return nearest
}

export type LessonPickData = {
  plates: TectonicPlate[]
  boundaries: PlateBoundaries
  seafloorAge: SeafloorAgeGrid | null
}

export function lessonClickMatches(
  target: string,
  point: LatLon,
  data: LessonPickData
): boolean {
  if (target === "atlantic-ridge") {
    return atlanticRidgeNear(data.boundaries, point)
  }
  if (target === "young-floor") {
    return data.seafloorAge != null && youngFloorNear(data.seafloorAge, point)
  }
  if (target === "old-floor") {
    return data.seafloorAge != null && oldFloorNear(data.seafloorAge, point)
  }
  if (target === "ring-of-fire") {
    return ringOfFireNear(data.boundaries, point)
  }
  if (target === "hawaii") return hawaiiNear(point)
  if (target === "himalayas") return himalayasNear(point)
  if (target === "mariana-trench") return marianaTrenchNear(point)
  if (target === "apart" || target === "together" || target === "slide") {
    return nearestBoundary(data.boundaries, point)?.kind === target
  }
  return plateAt(data.plates, point)?.id === target
}

export function lessonBoundaryHit(
  point: LatLon,
  data: LessonPickData
): { kind: BoundaryKind; point: LatLon } | null {
  return nearestBoundary(data.boundaries, point)
}
