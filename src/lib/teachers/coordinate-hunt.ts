import { countryAt, regionAt, type CountryFeature } from "@/lib/earth/countries"
import {
  CONTINENT_LABELS,
  formatLatLon,
  OCEAN_LABELS,
  wrapLongitude,
  type ContinentId,
  type LatLon,
  type OceanId,
} from "@/lib/earth/geo-math"
import { pointInPolygons, type LandPolygon } from "@/lib/earth/land"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import type { MapBox } from "@/lib/teachers/worksheet-map"

export type HuntMode = "plot" | "read" | "mix"
export type HuntTask = "plot" | "read"

export type HuntItem = {
  letter: string
  task: HuntTask
  point: LatLon
  coordinates: string
  place: string
  kind: "continent" | "ocean"
  id: ContinentId | OceanId
}

export type CoordinateHuntSheet = {
  seed: number
  mode: HuntMode
  items: HuntItem[]
}

export type HuntData = {
  land: LandPolygon[]
  lakes: LandPolygon[]
  countries: CountryFeature[]
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const
const GRID_STEP = 10
const MAX_LAT = 70
const CLEARANCE_DEG = 3
const MIN_SEPARATION_DEG = 20
const ITEM_COUNT = 8
const candidateCache = new WeakMap<HuntData, HuntCandidate[]>()

export function parseCoordinateHuntSeed(value: unknown): number | undefined {
  const seed =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN
  if (!Number.isInteger(seed) || seed < 1 || seed > 999_999_999)
    return undefined
  return seed
}

export function randomCoordinateHuntSeed(): number {
  return 1 + Math.floor(Math.random() * 999_999_999)
}

export function huntTasks(mode: HuntMode): HuntTask[] {
  if (mode === "plot") return Array.from({ length: ITEM_COUNT }, () => "plot")
  if (mode === "read") return Array.from({ length: ITEM_COUNT }, () => "read")
  return ["plot", "plot", "plot", "plot", "read", "read", "read", "read"]
}

export function generateCoordinateHunt(
  seed: number,
  mode: HuntMode,
  data: HuntData
): CoordinateHuntSheet {
  const candidates = candidatePoints(data)
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const random = mulberry32(seed + attempt * 9973)
    const picked = pickPoints(candidates, random)
    if (!picked) continue
    const tasks = huntTasks(mode)
    return {
      seed,
      mode,
      items: picked.map((candidate, index) => ({
        letter: LETTERS[index]!,
        task: tasks[index]!,
        point: candidate.point,
        coordinates: formatLatLon(candidate.point),
        place: candidate.place,
        kind: candidate.kind,
        id: candidate.id,
      })),
    }
  }
  throw new Error("Could not build a coordinate hunt sheet.")
}

export function huntPointIsClear(
  point: LatLon,
  data: HuntData
): HuntCandidate | null {
  return classifyPoint(point, data)
}

export function coordinateHuntLayout(page: PageSize): {
  map: MapBox
  listTop: number
} {
  const listHeight = 48
  const labelBand = 8
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 4
  const mapBottom = page.heightMm - PAGE_MARGIN_MM - listHeight - 6
  const width = page.widthMm - PAGE_MARGIN_MM * 2 - labelBand
  const height = Math.min(
    width * (180 / 360),
    Math.max(36, mapBottom - mapTop - labelBand)
  )
  const fittedWidth = height * (360 / 180)
  return {
    map: {
      x: (page.widthMm - fittedWidth) / 2,
      y: mapTop,
      width: fittedWidth,
      height,
    },
    listTop: mapTop + height + labelBand + 3,
  }
}

type HuntCandidate = {
  point: LatLon
  place: string
  kind: "continent" | "ocean"
  id: ContinentId | OceanId
}

function candidatePoints(data: HuntData): HuntCandidate[] {
  const cached = candidateCache.get(data)
  if (cached) return cached
  const candidates: HuntCandidate[] = []
  for (let lat = -MAX_LAT; lat <= MAX_LAT; lat += GRID_STEP) {
    for (let lon = -180; lon < 180; lon += GRID_STEP) {
      const classified = classifyPoint({ lat, lon }, data)
      if (classified) candidates.push(classified)
    }
  }
  candidateCache.set(data, candidates)
  return candidates
}

function classifyPoint(point: LatLon, data: HuntData): HuntCandidate | null {
  const samples = neighborhood(point, CLEARANCE_DEG)
  let first: HuntCandidate | null = null
  for (const sample of samples) {
    const next = classifySample(sample, data)
    if (!next) return null
    if (!first) first = next
    else if (first.kind !== next.kind || first.id !== next.id) return null
  }
  return first
    ? {
        ...first,
        point,
      }
    : null
}

function classifySample(point: LatLon, data: HuntData): HuntCandidate | null {
  if (isExcludedWater(point)) return null
  if (pointInPolygons(data.lakes, point.lon, point.lat)) return null
  const onLand = pointInPolygons(data.land, point.lon, point.lat)
  const country = countryAt(data.countries, point)
  const countryLand = Boolean(country?.continent)
  if (onLand !== countryLand) return null
  const region = regionAt(data.countries, point)
  if (region.kind === "continent") {
    if (region.id === "australia" && country?.name !== "Australia") return null
    return {
      point,
      kind: "continent",
      id: region.id,
      place: CONTINENT_LABELS[region.id],
    }
  }
  return {
    point,
    kind: "ocean",
    id: region.id,
    place: OCEAN_LABELS[region.id],
  }
}

function neighborhood(point: LatLon, radius: number): LatLon[] {
  const samples: LatLon[] = [point]
  for (let dLat = -radius; dLat <= radius; dLat += 1) {
    for (let dLon = -radius; dLon <= radius; dLon += 1) {
      if (dLat === 0 && dLon === 0) continue
      if (Math.hypot(dLat, dLon) > radius + 0.01) continue
      samples.push({
        lat: point.lat + dLat,
        lon: wrapLongitude(point.lon + dLon),
      })
    }
  }
  return samples
}

function pickPoints(
  candidates: HuntCandidate[],
  random: () => number
): HuntCandidate[] | null {
  const pool = shuffle(candidates, random)
  const land = pool.filter((item) => item.kind === "continent")
  const ocean = pool.filter((item) => item.kind === "ocean")
  const picked: HuntCandidate[] = []

  const take = (source: HuntCandidate[], count: number) => {
    for (const item of source) {
      if (picked.length >= ITEM_COUNT) break
      if (count <= 0) break
      if (!farEnough(item, picked)) continue
      picked.push(item)
      count -= 1
    }
  }

  take(land, 4)
  take(ocean, 2)
  take(pool, ITEM_COUNT)
  if (picked.length < ITEM_COUNT) return null
  const continents = new Set(
    picked.filter((item) => item.kind === "continent").map((item) => item.id)
  )
  const oceans = picked.filter((item) => item.kind === "ocean")
  if (continents.size < 3 || oceans.length < 2) return null
  if (picked.filter((item) => item.kind === "continent").length < 4) return null
  return shuffle(picked, random)
}

function farEnough(item: HuntCandidate, picked: HuntCandidate[]): boolean {
  return picked.every(
    (other) => angularDistance(item.point, other.point) >= MIN_SEPARATION_DEG
  )
}

export function angularDistance(a: LatLon, b: LatLon): number {
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const dLat = lat2 - lat1
  const dLon = (wrapLongitude(b.lon - a.lon) * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return (2 * Math.asin(Math.min(1, Math.sqrt(h))) * 180) / Math.PI
}

function isExcludedWater(point: LatLon): boolean {
  const lon = wrapLongitude(point.lon)
  if (inBox(point.lat, lon, 51, 66, -95, -77)) return true
  if (inBox(point.lat, lon, 30, 46, -6, 36.5)) return true
  if (inBox(point.lat, lon, 40.8, 47.3, 27.3, 41.8)) return true
  if (inBox(point.lat, lon, 12.4, 30.1, 32.2, 43.6)) return true
  return false
}

function inBox(
  lat: number,
  lon: number,
  south: number,
  north: number,
  west: number,
  east: number
): boolean {
  return lat >= south && lat <= north && lon >= west && lon <= east
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const next = [...items]
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const current = next[index]!
    next[index] = next[swap]!
    next[swap] = current
  }
  return next
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let next = state
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}
