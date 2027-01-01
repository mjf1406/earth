/**
 * Builds compact tectonic plate globe data.
 * Run: bun scripts/generate-plate-data.ts
 *
 * Plate outlines and classified boundary steps: Bird, 2003, PB2002,
 * GeoJSON by Hugo Ahlenius, Nordpil and Peter Bird.
 * Licensed under the Open Data Commons Attribution License (ODC-By).
 * Earthquakes: USGS catalog, magnitude 6 and up, 2000 through 2025.
 */
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { geoArea } from "d3-geo"

import { wrapLongitude } from "../src/lib/earth/geo-math"
import { closeRing, unwrapRing, type LonLat } from "../src/lib/earth/land"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "public/data")

const PLATES_URL =
  "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_plates.json"
const STEPS_URL =
  "https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_steps.json"
const QUAKES_URL =
  "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=2000-01-01&endtime=2026-01-01&minmagnitude=6&orderby=time-asc"

const APART = new Set(["OSR", "CRB"])
const TOGETHER = new Set(["SUB", "OCB", "CCB"])
const SLIDE = new Set(["OTF", "CTF"])
const HEMISPHERE_AREA = Math.PI * 2

type BoundaryKind = "apart" | "together" | "slide"

type GeoJsonGeometry =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] }
  | { type: "LineString"; coordinates: number[][] }
  | { type: "Point"; coordinates: number[] }

type GeoJsonFeature = {
  properties: Record<string, unknown> | null
  geometry: GeoJsonGeometry | null
}

type GeoJsonCollection = {
  features: GeoJsonFeature[]
}

type PlatePolygon = {
  outer: LonLat[]
  holes: LonLat[][]
}

type PackedPlate = {
  id: string
  code: string
  name: string
  polygons: PlatePolygon[]
}

function propString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function plateId(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function roundCoord(value: number): number {
  return Math.round(value * 1000) / 1000
}

function roundPoint(lon: number, lat: number): LonLat {
  return [roundCoord(wrapLongitude(lon)), roundCoord(lat)]
}

function boundaryKind(stepClass: string): BoundaryKind | null {
  if (APART.has(stepClass)) return "apart"
  if (TOGETHER.has(stepClass)) return "together"
  if (SLIDE.has(stepClass)) return "slide"
  return null
}

function ringFromCoords(ring: number[][]): LonLat[] {
  const points: LonLat[] = []
  for (const pair of ring) {
    const lon = pair[0]
    const lat = pair[1]
    if (lon == null || lat == null) continue
    const next = roundPoint(lon, lat)
    const previous = points[points.length - 1]
    if (previous && previous[0] === next[0] && previous[1] === next[1]) continue
    points.push(next)
  }
  return closeRing(points)
}

function sphericalRingArea(ring: LonLat[]): number {
  return geoArea({
    type: "Polygon",
    coordinates: [ring],
  })
}

function orientOuter(ring: LonLat[]): LonLat[] {
  if (ring.length < 3) return ring
  return sphericalRingArea(ring) > HEMISPHERE_AREA ? [...ring].reverse() : ring
}

function polygonsFromGeometry(
  geometry: Extract<GeoJsonGeometry, { type: "Polygon" | "MultiPolygon" }>
): PlatePolygon[] {
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates
  return polygons
    .map((polygon) => {
      const outer = orientOuter(ringFromCoords(polygon[0] ?? []))
      const holes = polygon
        .slice(1)
        .map(ringFromCoords)
        .filter((hole) => hole.length >= 3)
      return { outer, holes }
    })
    .filter((polygon) => polygon.outer.length >= 3)
}

function samePoint(a: LonLat, b: LonLat): boolean {
  return a[0] === b[0] && a[1] === b[1]
}

function joinPolylines(segments: Array<[LonLat, LonLat]>): LonLat[][] {
  const unused = segments.map((segment) => [segment[0], segment[1]] as LonLat[])
  const lines: LonLat[][] = []
  while (unused.length > 0) {
    const line = unused.pop()!
    let grew = true
    while (grew) {
      grew = false
      for (let index = 0; index < unused.length; index += 1) {
        const candidate = unused[index]!
        const start = line[0]!
        const end = line[line.length - 1]!
        const candStart = candidate[0]!
        const candEnd = candidate[candidate.length - 1]!
        if (samePoint(end, candStart)) {
          line.push(...candidate.slice(1))
        } else if (samePoint(end, candEnd)) {
          line.push(...candidate.slice(0, -1).reverse())
        } else if (samePoint(start, candEnd)) {
          line.unshift(...candidate.slice(0, -1))
        } else if (samePoint(start, candStart)) {
          line.unshift(...candidate.slice(1).reverse())
        } else {
          continue
        }
        unused.splice(index, 1)
        grew = true
        break
      }
    }
    if (line.length >= 2) lines.push(line)
  }
  return lines
}

async function fetchJson(url: string): Promise<GeoJsonCollection> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Could not download ${url}: ${response.status}`)
  }
  return (await response.json()) as GeoJsonCollection
}

function packPlates(collection: GeoJsonCollection): PackedPlate[] {
  const byCode = new Map<string, PackedPlate>()
  for (const feature of collection.features) {
    const code = propString(feature.properties?.Code)
    const name = propString(feature.properties?.PlateName)
    if (!code || !name || !feature.geometry) continue
    if (
      feature.geometry.type !== "Polygon" &&
      feature.geometry.type !== "MultiPolygon"
    ) {
      continue
    }
    const polygons = polygonsFromGeometry(feature.geometry)
    const existing = byCode.get(code)
    if (existing) {
      existing.polygons.push(...polygons)
      continue
    }
    byCode.set(code, {
      id: plateId(name),
      code,
      name,
      polygons,
    })
  }
  return [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name))
}

function packBoundaries(collection: GeoJsonCollection) {
  const grouped: Record<BoundaryKind, Array<[LonLat, LonLat]>> = {
    apart: [],
    together: [],
    slide: [],
  }
  for (const feature of collection.features) {
    const kind = boundaryKind(propString(feature.properties?.STEPCLASS))
    if (!kind) continue
    const startLon = Number(feature.properties?.STARTLONG)
    const startLat = Number(feature.properties?.STARTLAT)
    const endLon = Number(feature.properties?.FINALLONG)
    const endLat = Number(feature.properties?.FINALLAT)
    if (
      ![startLon, startLat, endLon, endLat].every((value) =>
        Number.isFinite(value)
      )
    ) {
      continue
    }
    grouped[kind].push([
      roundPoint(startLon, startLat),
      roundPoint(endLon, endLat),
    ])
  }
  return {
    apart: joinPolylines(grouped.apart),
    together: joinPolylines(grouped.together),
    slide: joinPolylines(grouped.slide),
  }
}

function packEarthquakes(
  collection: GeoJsonCollection
): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (const feature of collection.features) {
    if (feature.geometry?.type !== "Point") continue
    const lon = feature.geometry.coordinates[0]
    const lat = feature.geometry.coordinates[1]
    if (lon == null || lat == null) continue
    points.push([
      Math.round(wrapLongitude(lon) * 100) / 100,
      Math.round(lat * 100) / 100,
    ])
  }
  return points
}

function unwrapForCheck(ring: LonLat[]): LonLat[] {
  return unwrapRing(ring)
}

async function main() {
  await mkdir(outDir, { recursive: true })
  const [platesJson, stepsJson, quakesJson] = await Promise.all([
    fetchJson(PLATES_URL),
    fetchJson(STEPS_URL),
    fetchJson(QUAKES_URL),
  ])
  const plates = packPlates(platesJson)
  const boundaries = packBoundaries(stepsJson)
  const earthquakes = packEarthquakes(quakesJson)

  const pacific = plates.find((plate) => plate.id === "pacific")
  if (!pacific) throw new Error("Pacific plate missing")
  for (const polygon of pacific.polygons) {
    unwrapForCheck(polygon.outer)
  }

  await writeFile(
    path.join(outDir, "plates.json"),
    `${JSON.stringify({ plates })}\n`
  )
  await writeFile(
    path.join(outDir, "plate-boundaries.json"),
    `${JSON.stringify(boundaries)}\n`
  )
  await writeFile(
    path.join(outDir, "earthquakes.json"),
    `${JSON.stringify({ points: earthquakes })}\n`
  )

  console.log(
    `Wrote ${plates.length} plates, ${boundaries.apart.length + boundaries.together.length + boundaries.slide.length} boundary lines, ${earthquakes.length} earthquakes`
  )
}

await main()
