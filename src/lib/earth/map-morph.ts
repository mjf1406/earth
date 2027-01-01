import { geoEqualEarthRaw, geoMercatorRaw } from "d3-geo"

import { latLonToXyz, wrapLongitude } from "./geo-math"

export type MorphKind = "globe" | "mercator" | "equal-earth"

export type MorphVec = {
  x: number
  y: number
  z: number
}

export const MORPH_STRIP_COUNT = 12
export const MERCATOR_MAX_LAT = 85
export const MORPH_SPHERE_RADIUS = 1

const DEG = Math.PI / 180
const STRIP_LON = 360 / MORPH_STRIP_COUNT
const ORANGE_PEEL_GAP = 0.16

export const MERCATOR_STAGE = {
  globeEnd: 0.12,
  tubeEnd: 0.38,
  unrollEnd: 0.7,
} as const

export const EQUAL_EARTH_STAGE = {
  globeEnd: 0.1,
  cutEnd: 0.22,
  peelEnd: 0.58,
  holdEnd: 0.7,
} as const

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function lerpVec(a: MorphVec, b: MorphVec, t: number): MorphVec {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  }
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

export function stageProgress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0
  return clamp01((t - start) / (end - start))
}

export function morphLatitude(kind: MorphKind, lat: number): number {
  if (kind !== "mercator") return lat
  return Math.min(MERCATOR_MAX_LAT, Math.max(-MERCATOR_MAX_LAT, lat))
}

export function stripIndexForLon(lon: number): number {
  const wrapped = wrapLongitude(lon)
  const shifted = wrapped === 180 ? -180 : wrapped
  const index = Math.floor((shifted + 180) / STRIP_LON)
  return Math.min(MORPH_STRIP_COUNT - 1, Math.max(0, index))
}

export function stripLonRange(strip: number): { west: number; east: number } {
  const west = -180 + strip * STRIP_LON
  return { west, east: west + STRIP_LON }
}

export function spherePoint(lat: number, lon: number): MorphVec {
  return latLonToXyz(lat, lon, MORPH_SPHERE_RADIUS)
}

export function mercatorMapPoint(lat: number, lon: number): MorphVec {
  const clamped = morphLatitude("mercator", lat)
  const projected = geoMercatorRaw(lon * DEG, clamped * DEG)
  return { x: projected[0], y: projected[1], z: 0 }
}

export function equalEarthMapPoint(lat: number, lon: number): MorphVec {
  const projected = geoEqualEarthRaw(lon * DEG, lat * DEG)
  return { x: projected[0], y: projected[1], z: 0 }
}

export function cylinderPoint(lat: number, lon: number): MorphVec {
  const lonR = lon * DEG
  return {
    x: Math.cos(lonR),
    y: lat * DEG,
    z: -Math.sin(lonR),
  }
}

export function unrolledTubePoint(
  lat: number,
  lon: number,
  unroll: number
): MorphVec {
  const lonR = lon * DEG
  const y = lat * DEG
  const k = Math.max(1e-5, 1 - unroll)
  const angle = lonR * k
  return {
    x: 1 + (Math.cos(angle) - 1) / k,
    y,
    z: -Math.sin(angle) / k,
  }
}

export function faceCamera(point: MorphVec, turn: number): MorphVec {
  const angle = (-Math.PI / 2) * turn
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const x = point.x * cos + point.z * sin
  const z = -point.x * sin + point.z * cos
  return {
    x,
    y: point.y,
    z: z - turn,
  }
}

function stripCenterLon(strip: number): number {
  const { west, east } = stripLonRange(strip)
  return (west + east) / 2
}

function orangePeelPoint(
  lat: number,
  lon: number,
  strip: number,
  gap: number
): MorphVec {
  const center = stripCenterLon(strip)
  const latR = lat * DEG
  const dLon = wrapLongitude(lon - center) * DEG
  const xLocal = dLon * Math.cos(latR)
  const spacing = STRIP_LON * DEG + gap
  return {
    x: (strip - (MORPH_STRIP_COUNT - 1) / 2) * spacing + xLocal,
    y: latR,
    z: 0,
  }
}

function stripPeelAmount(peel: number, strip: number): number {
  const delay = (Math.abs(strip - (MORPH_STRIP_COUNT - 1) / 2) / 5.5) * 0.38
  return easeInOutCubic(stageProgress(peel, delay, 1))
}

export function mercatorMorphPoint(
  lat: number,
  lon: number,
  t: number
): MorphVec {
  const progress = clamp01(t)
  const usedLat = morphLatitude("mercator", lat)
  const usedLon = wrapLongitude(lon)
  const sphere = spherePoint(usedLat, usedLon)
  if (progress <= MERCATOR_STAGE.globeEnd) return sphere

  const tube = cylinderPoint(usedLat, usedLon)
  if (progress <= MERCATOR_STAGE.tubeEnd) {
    const u = easeInOutCubic(
      stageProgress(progress, MERCATOR_STAGE.globeEnd, MERCATOR_STAGE.tubeEnd)
    )
    return lerpVec(sphere, tube, u)
  }

  if (progress <= MERCATOR_STAGE.unrollEnd) {
    const u = easeInOutCubic(
      stageProgress(progress, MERCATOR_STAGE.tubeEnd, MERCATOR_STAGE.unrollEnd)
    )
    const unrolled = unrolledTubePoint(usedLat, usedLon, u)
    return faceCamera(unrolled, u)
  }

  const flat = faceCamera(unrolledTubePoint(usedLat, usedLon, 1), 1)
  const map = mercatorMapPoint(usedLat, usedLon)
  const u = easeInOutCubic(stageProgress(progress, MERCATOR_STAGE.unrollEnd, 1))
  return lerpVec(flat, map, u)
}

export function equalEarthMorphPoint(
  lat: number,
  lon: number,
  t: number,
  strip = stripIndexForLon(lon)
): MorphVec {
  const progress = clamp01(t)
  const usedLon = wrapLongitude(lon)
  const sphere = spherePoint(lat, usedLon)
  if (progress <= EQUAL_EARTH_STAGE.cutEnd) return sphere

  const peel = stageProgress(
    progress,
    EQUAL_EARTH_STAGE.cutEnd,
    EQUAL_EARTH_STAGE.peelEnd
  )
  const peeled = stripPeelAmount(peel, strip)
  const open = orangePeelPoint(lat, usedLon, strip, ORANGE_PEEL_GAP)
  if (progress <= EQUAL_EARTH_STAGE.peelEnd) {
    return lerpVec(sphere, open, peeled)
  }

  if (progress <= EQUAL_EARTH_STAGE.holdEnd) return open

  const close = easeInOutCubic(
    stageProgress(progress, EQUAL_EARTH_STAGE.holdEnd, 1)
  )
  return lerpVec(open, equalEarthMapPoint(lat, usedLon), close)
}

export function morphPoint(
  kind: MorphKind,
  lat: number,
  lon: number,
  t: number,
  strip = stripIndexForLon(lon)
): MorphVec {
  if (kind === "globe") return spherePoint(lat, lon)
  if (kind === "mercator") return mercatorMorphPoint(lat, lon, t)
  return equalEarthMorphPoint(lat, lon, t, strip)
}

export function morphStageCaption(kind: MorphKind, t: number): string {
  const progress = clamp01(t)
  if (kind === "globe" || progress <= 0.02) return "The globe"
  if (kind === "mercator") {
    if (progress < MERCATOR_STAGE.globeEnd) return "The globe"
    if (progress < MERCATOR_STAGE.tubeEnd) return "A paper tube wraps the globe"
    if (progress < MERCATOR_STAGE.unrollEnd) return "The tube unrolls"
    if (progress < 0.98) return "The map stretches north and south"
    return "Mercator"
  }
  if (progress < EQUAL_EARTH_STAGE.globeEnd) return "The globe"
  if (progress < EQUAL_EARTH_STAGE.cutEnd) return "The globe is cut into strips"
  if (progress < EQUAL_EARTH_STAGE.peelEnd) return "The strips peel open"
  if (progress < EQUAL_EARTH_STAGE.holdEnd) return "The strips lie flat"
  if (progress < 0.98) return "The gaps close"
  return "Equal Earth"
}

export function morphShowsTube(kind: MorphKind, t: number): boolean {
  if (kind !== "mercator") return false
  const progress = clamp01(t)
  return (
    progress >= MERCATOR_STAGE.globeEnd && progress < MERCATOR_STAGE.unrollEnd
  )
}

export function morphTubeUnroll(t: number): number {
  return easeInOutCubic(
    stageProgress(t, MERCATOR_STAGE.tubeEnd, MERCATOR_STAGE.unrollEnd)
  )
}

export function morphShowsCuts(kind: MorphKind, t: number): boolean {
  if (kind !== "equal-earth") return false
  const progress = clamp01(t)
  return (
    progress >= EQUAL_EARTH_STAGE.globeEnd &&
    progress < EQUAL_EARTH_STAGE.peelEnd
  )
}

export function morphCutTrace(t: number): number {
  return stageProgress(t, EQUAL_EARTH_STAGE.globeEnd, EQUAL_EARTH_STAGE.cutEnd)
}

export function morphAtmosphere(kind: MorphKind, t: number): number {
  if (kind === "globe") return 1
  return 1 - easeInOutCubic(clamp01(t))
}

export type MorphBounds = {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export function morphBounds(kind: MorphKind, t: number): MorphBounds {
  const bounds: MorphBounds = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
  }
  const latMin = kind === "mercator" ? -MERCATOR_MAX_LAT : -90
  const latMax = kind === "mercator" ? MERCATOR_MAX_LAT : 90
  for (let lat = latMin; lat <= latMax; lat += 10) {
    for (let lon = -180; lon <= 180; lon += 10) {
      const point = morphPoint(kind, lat, lon, t)
      bounds.minX = Math.min(bounds.minX, point.x)
      bounds.maxX = Math.max(bounds.maxX, point.x)
      bounds.minY = Math.min(bounds.minY, point.y)
      bounds.maxY = Math.max(bounds.maxY, point.y)
      bounds.minZ = Math.min(bounds.minZ, point.z)
      bounds.maxZ = Math.max(bounds.maxZ, point.z)
    }
  }
  return bounds
}

export function morphFraming(
  kind: MorphKind,
  t: number,
  aspect: number
): { distance: number; lookAt: MorphVec } {
  const bounds = morphBounds(kind, t)
  const lookAt = {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
    z: (bounds.minZ + bounds.maxZ) / 2,
  }
  const width = Math.max(0.4, bounds.maxX - bounds.minX)
  const height = Math.max(0.4, bounds.maxY - bounds.minY)
  const depth = Math.max(0.4, bounds.maxZ - bounds.minZ)
  const safeAspect = aspect > 0 ? aspect : 1
  const fov = (45 * Math.PI) / 180
  const fitHeight = height / 2 / Math.tan(fov / 2)
  const fitWidth = width / 2 / Math.tan(fov / 2) / safeAspect
  const distance = Math.max(fitHeight, fitWidth, depth) * 1.28 + 0.55
  return { distance, lookAt }
}

export function mapUv(
  kind: MorphKind,
  lat: number,
  lon: number
): { u: number; v: number } {
  const usedLat = morphLatitude(kind === "globe" ? "equal-earth" : kind, lat)
  const latMin = kind === "mercator" ? -MERCATOR_MAX_LAT : -90
  const latMax = kind === "mercator" ? MERCATOR_MAX_LAT : 90
  return {
    u: (wrapLongitude(lon) + 180) / 360,
    v: (usedLat - latMin) / (latMax - latMin),
  }
}

export function latLonFromUv(
  kind: MorphKind,
  u: number,
  v: number
): { lat: number; lon: number } {
  const latMin = kind === "mercator" ? -MERCATOR_MAX_LAT : -90
  const latMax = kind === "mercator" ? MERCATOR_MAX_LAT : 90
  return {
    lon: wrapLongitude(u * 360 - 180),
    lat: latMin + clamp01(v) * (latMax - latMin),
  }
}
