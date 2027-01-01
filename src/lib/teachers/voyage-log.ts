import {
  formatLatLon,
  formatLatitude,
  formatLongitude,
  type LatLon,
} from "@/lib/earth/geo-math"
import {
  angularDistance,
  clearHuntCandidates,
  type HuntCandidate,
  type HuntData,
} from "@/lib/teachers/coordinate-hunt"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import { mulberry32, shuffle } from "@/lib/teachers/seeded-random"
import type { MapBox } from "@/lib/teachers/worksheet-map"

export type VoyageStop = {
  point: LatLon
  coordinates: string
  place: string
  kind: "continent" | "ocean"
}

export type VoyageLeg = {
  from: VoyageStop
  to: VoyageStop
  instruction: string
}

export type Voyage = {
  name: string
  stops: VoyageStop[]
  legs: VoyageLeg[]
}

export type VoyageLogSheet = {
  seed: number
  voyages: Voyage[]
}

const VOYAGE_COUNT = 2
const LEG_COUNT = 4
const MAX_LAT = 70
const MIN_SEPARATION_DEG = 20
const LAT_STEPS = [-20, -10, 0, 10, 20]
const LON_STEPS = [-40, -30, -20, -10, 10, 20, 30, 40]

export function generateVoyageLog(
  seed: number,
  data: HuntData
): VoyageLogSheet {
  const candidates = clearHuntCandidates(data)
  const byKey = new Map(
    candidates.map((item) => [pointKey(item.point), item] as const)
  )
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const random = mulberry32(seed + attempt * 9973)
    const voyages: Voyage[] = []
    const used: HuntCandidate[] = []
    let failed = false
    for (let index = 0; index < VOYAGE_COUNT; index += 1) {
      const voyage = buildVoyage(
        index === 0 ? "Voyage 1" : "Voyage 2",
        byKey,
        candidates,
        used,
        random
      )
      if (!voyage) {
        failed = true
        break
      }
      voyages.push(voyage.voyage)
      used.push(...voyage.candidates)
    }
    if (!failed && voyages.length === VOYAGE_COUNT) {
      return { seed, voyages }
    }
  }
  throw new Error("Could not build a voyage log sheet.")
}

export function voyageInstruction(from: LatLon, to: LatLon): string {
  const dLat = to.lat - from.lat
  const dLon = to.lon - from.lon
  const parts: string[] = []
  if (dLat !== 0) {
    parts.push(`${Math.abs(dLat)}° ${dLat > 0 ? "north" : "south"}`)
  }
  if (dLon !== 0) {
    parts.push(`${Math.abs(dLon)}° ${dLon > 0 ? "east" : "west"}`)
  }
  return parts.join(", ")
}

export function voyageLogLayout(page: PageSize): {
  map: MapBox
  listTop: number
} {
  const listHeight = 52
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

function buildVoyage(
  name: string,
  byKey: Map<string, HuntCandidate>,
  candidates: HuntCandidate[],
  used: HuntCandidate[],
  random: () => number
): { voyage: Voyage; candidates: HuntCandidate[] } | null {
  const starts = shuffle(candidates, random)
  for (const start of starts) {
    if (!farEnough(start, used)) continue
    const path = walk(start, byKey, used, random)
    if (!path) continue
    const stops = path.map(toStop)
    return {
      voyage: {
        name,
        stops,
        legs: stops.slice(0, -1).map((from, index) => ({
          from,
          to: stops[index + 1]!,
          instruction: voyageInstruction(from.point, stops[index + 1]!.point),
        })),
      },
      candidates: path,
    }
  }
  return null
}

function walk(
  start: HuntCandidate,
  byKey: Map<string, HuntCandidate>,
  used: HuntCandidate[],
  random: () => number
): HuntCandidate[] | null {
  const path = [start]
  for (let leg = 0; leg < LEG_COUNT; leg += 1) {
    const current = path[path.length - 1]!
    const options: HuntCandidate[] = []
    for (const dLat of LAT_STEPS) {
      for (const dLon of LON_STEPS) {
        if (dLat === 0 && dLon === 0) continue
        const nextPoint = {
          lat: current.point.lat + dLat,
          lon: current.point.lon + dLon,
        }
        if (Math.abs(nextPoint.lat) > MAX_LAT) continue
        if (nextPoint.lon < -180 || nextPoint.lon > 170) continue
        if (crossesAntimeridian(current.point.lon, nextPoint.lon)) continue
        const next = byKey.get(pointKey(nextPoint))
        if (!next) continue
        if (
          path.some((item) => pointKey(item.point) === pointKey(next.point))
        ) {
          continue
        }
        if (!farEnough(next, used)) continue
        options.push(next)
      }
    }
    if (options.length === 0) return null
    path.push(shuffle(options, random)[0]!)
  }
  return path
}

function toStop(candidate: HuntCandidate): VoyageStop {
  return {
    point: candidate.point,
    coordinates: formatLatLon(candidate.point),
    place: candidate.place,
    kind: candidate.kind,
  }
}

function farEnough(item: HuntCandidate, used: HuntCandidate[]): boolean {
  return used.every(
    (other) => angularDistance(item.point, other.point) >= MIN_SEPARATION_DEG
  )
}

function crossesAntimeridian(fromLon: number, toLon: number): boolean {
  return Math.abs(toLon - fromLon) > 180
}

function pointKey(point: LatLon): string {
  return `${point.lat}:${point.lon}`
}

export function formatMove(point: LatLon): string {
  return `${formatLatitude(point.lat)}, ${formatLongitude(point.lon)}`
}
