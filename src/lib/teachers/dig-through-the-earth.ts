import { formatLatLon, wrapLongitude, type LatLon } from "@/lib/earth/geo-math"
import {
  angularDistance,
  clearHuntCandidates,
  huntPointIsClear,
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

export type DigPair = {
  letter: string
  start: LatLon
  startCoordinates: string
  startPlace: string
  opposite: LatLon
  oppositeCoordinates: string
  oppositePlace: string
  oppositeKind: "continent" | "ocean"
}

export type DigThroughSheet = {
  seed: number
  pairs: DigPair[]
}

const LETTERS = ["A", "B", "C", "D", "E", "F"] as const
const PAIR_COUNT = 6
const MIN_SEPARATION_DEG = 20

export function antipode(point: LatLon): LatLon {
  return {
    lat: -point.lat,
    lon: wrapLongitude(point.lon + 180),
  }
}

export function generateDigThrough(
  seed: number,
  data: HuntData
): DigThroughSheet {
  const land = clearHuntCandidates(data).filter(
    (item) =>
      item.kind === "continent" &&
      item.point.lat !== 0 &&
      item.point.lon !== 0 &&
      Math.abs(item.point.lon) !== 180
  )
  for (let attempt = 0; attempt < 160; attempt += 1) {
    const random = mulberry32(seed + attempt * 9973)
    const picked = pickPairs(land, data, random)
    if (!picked) continue
    return {
      seed,
      pairs: picked.map((pair, index) => ({
        letter: LETTERS[index]!,
        start: pair.start.point,
        startCoordinates: formatLatLon(pair.start.point),
        startPlace: pair.start.place,
        opposite: pair.opposite.point,
        oppositeCoordinates: formatLatLon(pair.opposite.point),
        oppositePlace: pair.opposite.place,
        oppositeKind: pair.opposite.kind,
      })),
    }
  }
  throw new Error("Could not build a dig through the Earth sheet.")
}

export function digThroughLayout(page: PageSize): {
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

function pickPairs(
  land: HuntCandidate[],
  data: HuntData,
  random: () => number
): Array<{ start: HuntCandidate; opposite: HuntCandidate }> | null {
  const pool = shuffle(land, random)
  const landLand: Array<{ start: HuntCandidate; opposite: HuntCandidate }> = []
  const mixed: Array<{ start: HuntCandidate; opposite: HuntCandidate }> = []
  for (const start of pool) {
    const oppositePoint = antipode(start.point)
    if (Math.abs(oppositePoint.lat) > 70) continue
    if (oppositePoint.lat / 10 !== Math.round(oppositePoint.lat / 10)) continue
    if (oppositePoint.lon / 10 !== Math.round(oppositePoint.lon / 10)) continue
    const opposite = huntPointIsClear(oppositePoint, data)
    if (!opposite) continue
    const pair = { start, opposite }
    if (opposite.kind === "continent") landLand.push(pair)
    else mixed.push(pair)
  }
  if (landLand.length === 0) return null
  const picked: Array<{ start: HuntCandidate; opposite: HuntCandidate }> = []
  const take = (
    source: Array<{ start: HuntCandidate; opposite: HuntCandidate }>
  ) => {
    for (const pair of source) {
      if (picked.length >= PAIR_COUNT) return
      if (
        picked.some(
          (other) =>
            angularDistance(pair.start.point, other.start.point) <
              MIN_SEPARATION_DEG ||
            angularDistance(pair.opposite.point, other.opposite.point) <
              MIN_SEPARATION_DEG
        )
      ) {
        continue
      }
      picked.push(pair)
    }
  }
  take(shuffle(landLand, random).slice(0, 1))
  take(shuffle(mixed, random))
  take(shuffle(landLand, random))
  if (picked.length < PAIR_COUNT) return null
  if (!picked.some((pair) => pair.opposite.kind === "continent")) return null
  return shuffle(picked, random)
}
