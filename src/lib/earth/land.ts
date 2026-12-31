import { pointInRing, wrapLongitude } from "./geo-math"

export type LonLat = [number, number]

export type LandPolygon = {
  outer: LonLat[]
  holes: LonLat[][]
}

type GeoJsonGeometry =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] }

type GeoJsonFeature = {
  geometry: GeoJsonGeometry | null
}

type GeoJsonCollection = {
  features: GeoJsonFeature[]
}

function ringFromCoords(ring: number[][]): LonLat[] {
  return ring.map((pair) => [pair[0] ?? 0, pair[1] ?? 0] as LonLat)
}

export function polygonsFromGeometry(geometry: GeoJsonGeometry): LandPolygon[] {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates
  return polygons
    .filter((polygon) => polygon.length > 0)
    .map((polygon) => ({
      outer: ringFromCoords(polygon[0] ?? []),
      holes: polygon.slice(1).map(ringFromCoords),
    }))
}

export function parseLand(collection: GeoJsonCollection): LandPolygon[] {
  const land: LandPolygon[] = []
  for (const feature of collection.features) {
    if (!feature.geometry) continue
    land.push(...polygonsFromGeometry(feature.geometry))
  }
  return land
}

function ringSamplePoint(ring: LonLat[]): LonLat {
  const open = closeRing(ring)
  if (open.length === 0) return [0, 0]
  let lon = 0
  let lat = 0
  for (const pair of open) {
    lon += pair[0]
    lat += pair[1]
  }
  const centroid: LonLat = [lon / open.length, lat / open.length]
  if (pointInRing(centroid[0], centroid[1], open)) return centroid
  return open[0]!
}

function polygonContainsPoint(
  polygon: LandPolygon,
  lon: number,
  lat: number
): boolean {
  if (!pointInRing(lon, lat, polygon.outer)) return false
  return !polygon.holes.some((hole) => pointInRing(lon, lat, hole))
}

export function pointInPolygons(
  polygons: LandPolygon[],
  lon: number,
  lat: number
): boolean {
  return polygons.some((polygon) => polygonContainsPoint(polygon, lon, lat))
}

export function punchLakeHoles(
  land: LandPolygon[],
  lakes: LandPolygon[]
): LandPolygon[] {
  const next = land.map((polygon) => ({
    outer: polygon.outer,
    holes: [...polygon.holes],
  }))
  for (const lake of lakes) {
    const sample = ringSamplePoint(lake.outer)
    const host = next.find((polygon) =>
      polygonContainsPoint(polygon, sample[0], sample[1])
    )
    if (!host) continue
    host.holes.push(lake.outer)
  }
  return next
}

let landPromise: Promise<LandPolygon[]> | null = null
let lakesPromise: Promise<LandPolygon[]> | null = null

async function fetchGeoJson(path: string): Promise<GeoJsonCollection> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error("Could not load Earth.")
  }
  return (await response.json()) as GeoJsonCollection
}

export async function fetchLakes(): Promise<LandPolygon[]> {
  if (!lakesPromise) {
    lakesPromise = fetchGeoJson("/data/lakes.geojson")
      .then(parseLand)
      .catch((error: unknown) => {
        lakesPromise = null
        throw error
      })
  }
  return lakesPromise
}

export async function fetchLand(): Promise<LandPolygon[]> {
  if (!landPromise) {
    landPromise = fetchGeoJson("/data/land.geojson")
      .then(parseLand)
      .catch((error: unknown) => {
        landPromise = null
        throw error
      })
  }
  return landPromise
}

let landWithLakesPromise: Promise<LandPolygon[]> | null = null

export async function fetchLandWithLakeHoles(): Promise<LandPolygon[]> {
  if (!landWithLakesPromise) {
    landWithLakesPromise = Promise.all([
      fetchLand(),
      fetchLakes().catch(() => [] as LandPolygon[]),
    ])
      .then(([land, lakes]) => punchLakeHoles(land, lakes))
      .catch((error: unknown) => {
        landWithLakesPromise = null
        throw error
      })
  }
  return landWithLakesPromise
}

export function closeRing(ring: LonLat[]): LonLat[] {
  if (ring.length === 0) return []
  const first = ring[0]!
  const last = ring[ring.length - 1]!
  if (first[0] === last[0] && first[1] === last[1]) {
    return ring.slice(0, -1)
  }
  return ring
}

export function unwrapRing(ring: LonLat[]): LonLat[] {
  if (ring.length === 0) return []
  const unwrapped: LonLat[] = [[ring[0]![0], ring[0]![1]]]
  for (let index = 1; index < ring.length; index += 1) {
    const previousLon = unwrapped[index - 1]![0]
    let lon = ring[index]![0]
    while (lon - previousLon > 180) lon -= 360
    while (lon - previousLon < -180) lon += 360
    unwrapped.push([lon, ring[index]![1]])
  }
  return unwrapped
}

const POLE_LAT_EPSILON = 0.05

export function ringContainsPole(ring: LonLat[]): "north" | "south" | null {
  const open = closeRing(ring)
  if (open.length < 3) return null
  let wind = 0
  let latSum = 0
  let nearNorthPole = false
  let nearSouthPole = false
  for (let index = 0; index < open.length; index += 1) {
    const current = open[index]!
    const next = open[(index + 1) % open.length]!
    wind += wrapLongitude(next[0] - current[0])
    latSum += current[1]
    if (current[1] >= 90 - POLE_LAT_EPSILON) nearNorthPole = true
    if (current[1] <= -90 + POLE_LAT_EPSILON) nearSouthPole = true
  }
  // Natural Earth 110m closes Antarctica through the south pole. Older 50m
  // rings walked the polar circle, which cancels the coastline winding, so
  // near-pole vertices still mean the ring contains the pole.
  if (nearSouthPole) return "south"
  if (nearNorthPole) return "north"
  if (Math.abs(wind) < 180) return null
  return latSum / open.length < 0 ? "south" : "north"
}

export function polygonIsIce(polygon: LandPolygon): boolean {
  if (ringContainsPole(polygon.outer) === "south") return true
  return polygon.outer.every((pair) => pair[1] < -60)
}

export function preparePolarRing(
  ring: LonLat[],
  pole: "north" | "south"
): LonLat[] {
  const poleLat = pole === "south" ? -90 : 90
  const coast = closeRing(ring).filter(
    (pair) => Math.abs(pair[1] - poleLat) > POLE_LAT_EPSILON
  )
  const unwrapped = unwrapRing(coast)
  if (unwrapped.length < 3) return unwrapped
  const startLon = unwrapped[0]![0]
  const endLon = unwrapped[unwrapped.length - 1]![0]
  return [...unwrapped, [endLon, poleLat], [startLon, poleLat]]
}

export function alignRingTo(ring: LonLat[], reference: LonLat[]): LonLat[] {
  if (ring.length === 0 || reference.length === 0) return ring
  const refLon = reference[0]![0]
  let shift = 0
  const lon = ring[0]![0]
  while (lon + shift - refLon > 180) shift -= 360
  while (lon + shift - refLon < -180) shift += 360
  if (shift === 0) return ring
  return ring.map((pair) => [pair[0] + shift, pair[1]] as LonLat)
}

function closedMapRing(ring: LonLat[]): LonLat[] {
  if (ring.length === 0) return ring
  const first = ring[0]!
  const last = ring[ring.length - 1]!
  if (first[0] === last[0] && first[1] === last[1]) return ring
  return [...ring, first]
}

function mapRing(ring: LonLat[]): LonLat[] {
  const pole = ringContainsPole(ring)
  if (!pole) return ring
  return closedMapRing(
    preparePolarRing(ring, pole).map(
      (pair) => [wrapLongitude(pair[0]), pair[1]] as LonLat
    )
  )
}

export function landFeatureCollection(
  polygons: LandPolygon[],
  options?: { polarRings?: boolean }
) {
  const polarRings = options?.polarRings ?? true
  return {
    type: "FeatureCollection" as const,
    features: polygons.map((polygon) => ({
      type: "Feature" as const,
      properties: { ice: polygonIsIce(polygon) },
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          polarRings ? mapRing(polygon.outer) : closedMapRing(polygon.outer),
          ...polygon.holes,
        ],
      },
    })),
  }
}
