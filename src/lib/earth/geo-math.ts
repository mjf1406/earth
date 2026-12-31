export type LatLon = {
  lat: number
  lon: number
}

export type HemisphereId = "north" | "south" | "east" | "west"

export type ContinentId =
  | "africa"
  | "antarctica"
  | "asia"
  | "australia"
  | "europe"
  | "north-america"
  | "south-america"

export type OceanId = "pacific" | "atlantic" | "indian" | "southern" | "arctic"

export const CONTINENT_LABELS: Record<ContinentId, string> = {
  africa: "Africa",
  antarctica: "Antarctica",
  asia: "Asia",
  australia: "Australia",
  europe: "Europe",
  "north-america": "North America",
  "south-america": "South America",
}

export const OCEAN_LABELS: Record<OceanId, string> = {
  pacific: "Pacific Ocean",
  atlantic: "Atlantic Ocean",
  indian: "Indian Ocean",
  southern: "Southern Ocean",
  arctic: "Arctic Ocean",
}

export const HEMISPHERE_LABELS: Record<HemisphereId, string> = {
  north: "Northern Hemisphere",
  south: "Southern Hemisphere",
  east: "Eastern Hemisphere",
  west: "Western Hemisphere",
}

export const CONTINENT_IDS = Object.keys(CONTINENT_LABELS) as ContinentId[]
export const OCEAN_IDS = Object.keys(OCEAN_LABELS) as OceanId[]

export const CONTINENT_CENTERS: Record<ContinentId, LatLon> = {
  africa: { lat: 2, lon: 20 },
  antarctica: { lat: -80, lon: 0 },
  asia: { lat: 45, lon: 90 },
  australia: { lat: -25, lon: 134 },
  europe: { lat: 54, lon: 15 },
  "north-america": { lat: 45, lon: -100 },
  "south-america": { lat: -15, lon: -60 },
}

export const OCEAN_CENTERS: Record<OceanId, LatLon> = {
  pacific: { lat: 0, lon: -150 },
  atlantic: { lat: 10, lon: -30 },
  indian: { lat: -20, lon: 80 },
  southern: { lat: -68, lon: 0 },
  arctic: { lat: 80, lon: 0 },
}

const NATURAL_EARTH_CONTINENT: Record<string, ContinentId | null> = {
  Africa: "africa",
  Antarctica: "antarctica",
  Asia: "asia",
  Oceania: "australia",
  Europe: "europe",
  "North America": "north-america",
  "South America": "south-america",
  "Seven seas (open ocean)": null,
}

export function continentFromNaturalEarth(
  continent: string
): ContinentId | null {
  return NATURAL_EARTH_CONTINENT[continent] ?? null
}

export function wrapLongitude(lon: number): number {
  let wrapped = lon
  while (wrapped > 180) wrapped -= 360
  while (wrapped < -180) wrapped += 360
  return wrapped
}

export function clampLatitude(lat: number): number {
  return Math.min(90, Math.max(-90, lat))
}

/** Equirectangular projection into a 360 by 180 map. */
export function projectLatLon(
  lat: number,
  lon: number
): { x: number; y: number } {
  return {
    x: wrapLongitude(lon) + 180,
    y: 90 - clampLatitude(lat),
  }
}

export function unprojectLatLon(x: number, y: number): LatLon {
  return {
    lon: wrapLongitude(x - 180),
    lat: clampLatitude(90 - y),
  }
}

export function latLonToXyz(
  lat: number,
  lon: number,
  radius: number
): { x: number; y: number; z: number } {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  }
}

export function xyzToLatLon(x: number, y: number, z: number): LatLon {
  const radius = Math.hypot(x, y, z) || 1
  const lat = 90 - (Math.acos(y / radius) * 180) / Math.PI
  const lon = wrapLongitude((Math.atan2(z, -x) * 180) / Math.PI - 180)
  return { lat, lon }
}

export const GLOBE_CAMERA_FOV_DEG = 45
export const GLOBE_FOCUS_PADDING = 1.1
export const GLOBE_ORBIT_MIN_DISTANCE = 1.6
export const GLOBE_ORBIT_MAX_DISTANCE = 6.5

/** Camera distance that keeps a unit globe inside the view for this aspect. */
export function globeFitDistance(
  aspect: number,
  fovDeg = GLOBE_CAMERA_FOV_DEG,
  radius = 1,
  padding = GLOBE_FOCUS_PADDING
) {
  const safeAspect = aspect > 0 ? aspect : 1
  const halfVertical = ((fovDeg / 2) * Math.PI) / 180
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * safeAspect)
  const halfLimit = Math.min(halfVertical, halfHorizontal)
  const distance = (radius / Math.sin(halfLimit)) * padding
  return Math.min(
    GLOBE_ORBIT_MAX_DISTANCE,
    Math.max(GLOBE_ORBIT_MIN_DISTANCE, distance)
  )
}

export function hemispheresFor(lat: number, lon: number): HemisphereId[] {
  const wrapped = wrapLongitude(lon)
  const northSouth: HemisphereId = lat >= 0 ? "north" : "south"
  const eastWest: HemisphereId = wrapped >= 0 ? "east" : "west"
  return [northSouth, eastWest]
}

export function formatLatitude(lat: number): string {
  const abs = Math.abs(lat)
  if (abs < 0.05) return "0°"
  return `${abs.toFixed(0)}° ${lat > 0 ? "N" : "S"}`
}

export function formatLongitude(lon: number): string {
  const wrapped = wrapLongitude(lon)
  const abs = Math.abs(wrapped)
  if (abs < 0.05) return "0°"
  if (abs > 179.95) return "180°"
  return `${abs.toFixed(0)}° ${wrapped > 0 ? "E" : "W"}`
}

export function formatLatLon(point: LatLon): string {
  return `${formatLatitude(point.lat)}, ${formatLongitude(point.lon)}`
}

const PRECISE_DEGREE_DIGITS = 4
const PRECISE_ZERO_DEG = 0.5 * 10 ** -PRECISE_DEGREE_DIGITS
const PRECISE_ANTIMERIDIAN_DEG = 180 - PRECISE_ZERO_DEG

export function formatPreciseLatitude(lat: number): string {
  const abs = Math.abs(lat)
  if (abs < PRECISE_ZERO_DEG) return `0.${"0".repeat(PRECISE_DEGREE_DIGITS)}°`
  return `${abs.toFixed(PRECISE_DEGREE_DIGITS)}° ${lat > 0 ? "N" : "S"}`
}

export function formatPreciseLongitude(lon: number): string {
  const wrapped = wrapLongitude(lon)
  const abs = Math.abs(wrapped)
  if (abs < PRECISE_ZERO_DEG) return `0.${"0".repeat(PRECISE_DEGREE_DIGITS)}°`
  if (abs > PRECISE_ANTIMERIDIAN_DEG) {
    return `180.${"0".repeat(PRECISE_DEGREE_DIGITS)}°`
  }
  return `${abs.toFixed(PRECISE_DEGREE_DIGITS)}° ${wrapped > 0 ? "E" : "W"}`
}

export function formatPreciseLatLon(point: LatLon): string {
  return `${formatPreciseLatitude(point.lat)}, ${formatPreciseLongitude(point.lon)}`
}

export function nearLatitude(
  lat: number,
  target: number,
  toleranceDeg: number
): boolean {
  return Math.abs(lat - target) <= toleranceDeg
}

export function nearLongitude(
  lon: number,
  target: number,
  toleranceDeg: number
): boolean {
  const delta = Math.abs(wrapLongitude(lon) - wrapLongitude(target))
  return Math.min(delta, 360 - delta) <= toleranceDeg
}

export function nearLatLon(
  point: LatLon,
  target: LatLon,
  toleranceDeg: number
): boolean {
  return (
    nearLatitude(point.lat, target.lat, toleranceDeg) &&
    nearLongitude(point.lon, target.lon, toleranceDeg)
  )
}

export function longitudeDelta(lon: number, target: number): number {
  const delta = Math.abs(wrapLongitude(lon) - wrapLongitude(target))
  return Math.min(delta, 360 - delta)
}

/** Classroom hour bands: 15° wide, centered on 0°, 15°, 30°, and so on. */
export function timezoneOffsetFromLongitude(lon: number): number {
  const wrapped = wrapLongitude(lon)
  const offset = Math.round(wrapped / 15)
  if (offset > 12) return 12
  if (offset < -12) return -12
  return offset
}

export function formatUtcOffset(offsetHours: number): string {
  if (offsetHours === 0) return "UTC"
  const sign = offsetHours > 0 ? "+" : "−"
  return `UTC${sign}${Math.abs(offsetHours)}`
}

export type NamedLineId =
  | "equator"
  | "prime-meridian"
  | "tropic-of-cancer"
  | "tropic-of-capricorn"
  | "arctic-circle"
  | "antarctic-circle"
  | "international-date-line"

const NAMED_PARALLELS: Array<{ id: NamedLineId; lat: number }> = [
  { id: "equator", lat: 0 },
  { id: "tropic-of-cancer", lat: 23.44 },
  { id: "tropic-of-capricorn", lat: -23.44 },
  { id: "arctic-circle", lat: 66.56 },
  { id: "antarctic-circle", lat: -66.56 },
]

const NAMED_MERIDIANS: Array<{ id: NamedLineId; lon: number }> = [
  { id: "prime-meridian", lon: 0 },
]

export function nearestNamedLine(
  point: LatLon,
  toleranceDeg: number,
  dateLineDistance?: number
): NamedLineId | null {
  let bestId: NamedLineId | null = null
  let bestDistance = toleranceDeg
  for (const line of NAMED_PARALLELS) {
    const distance = Math.abs(point.lat - line.lat)
    if (distance <= bestDistance) {
      bestDistance = distance
      bestId = line.id
    }
  }
  for (const line of NAMED_MERIDIANS) {
    const distance = longitudeDelta(point.lon, line.lon)
    if (distance <= bestDistance) {
      bestDistance = distance
      bestId = line.id
    }
  }
  if (dateLineDistance != null && dateLineDistance <= bestDistance) {
    bestDistance = dateLineDistance
    bestId = "international-date-line"
  }
  return bestId
}

export function pointInRing(
  lon: number,
  lat: number,
  ring: Array<[number, number]>
): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i]?.[0] ?? 0
    const yi = ring[i]?.[1] ?? 0
    const xj = ring[j]?.[0] ?? 0
    const yj = ring[j]?.[1] ?? 0
    const intersects =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + Number.EPSILON) + xi
    if (intersects) inside = !inside
  }
  return inside
}
