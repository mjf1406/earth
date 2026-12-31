import {
  clampLatitude,
  formatLatLon,
  formatLatitude,
  formatLongitude,
  longitudeDelta,
  wrapLongitude,
  type LatLon,
} from "../geo-math"
import type { LessonStep } from "./types"

export const LATITUDE_LONGITUDE_WIZARD_STEP_COUNT = 24

export const GRID_STEP_DEG = 10
export const LINE_CLICK_TOLERANCE_DEG = 5

export type LatitudeLongitudeMarker = LatLon & {
  id: string
  label: string
  pin?: boolean
}

export type LatitudeLongitudeDegreeLabels = {
  latitudeLon: number
  longitudeLats: number[]
  showLatitude: boolean
  showLongitude: boolean
}

export type LatitudeLongitudeAccentLines = {
  latitudes: number[]
  longitudes: number[]
}

export type LatitudeLongitudeGlobeView = {
  showEquator: boolean
  showPrimeMeridian: boolean
  showAntimeridian: boolean
  showLatitudeLines: boolean
  showLongitudeLines: boolean
  showLegend: boolean
  degreeLabels: LatitudeLongitudeDegreeLabels | null
  accentLines: LatitudeLongitudeAccentLines
  markers: LatitudeLongitudeMarker[]
  focusPoint: LatLon | null
  focusZoom: number
}

const NO_ACCENT: LatitudeLongitudeAccentLines = {
  latitudes: [],
  longitudes: [],
}

const LONGITUDE_LABEL_LATS = [20, -20]

const LATITUDE_LABELS: LatitudeLongitudeDegreeLabels = {
  latitudeLon: -8,
  longitudeLats: LONGITUDE_LABEL_LATS,
  showLatitude: true,
  showLongitude: false,
}

const LONGITUDE_LABELS: LatitudeLongitudeDegreeLabels = {
  latitudeLon: 0,
  longitudeLats: LONGITUDE_LABEL_LATS,
  showLatitude: false,
  showLongitude: true,
}

const GRID_LABELS: LatitudeLongitudeDegreeLabels = {
  latitudeLon: -8,
  longitudeLats: LONGITUDE_LABEL_LATS,
  showLatitude: true,
  showLongitude: true,
}

function gridLabelsNear(lon: number): LatitudeLongitudeDegreeLabels {
  return {
    latitudeLon: wrapLongitude(lon - 18),
    longitudeLats: LONGITUDE_LABEL_LATS,
    showLatitude: true,
    showLongitude: true,
  }
}

const PLAIN: LatitudeLongitudeGlobeView = {
  showEquator: true,
  showPrimeMeridian: false,
  showAntimeridian: false,
  showLatitudeLines: true,
  showLongitudeLines: false,
  showLegend: false,
  degreeLabels: LATITUDE_LABELS,
  accentLines: NO_ACCENT,
  markers: [],
  focusPoint: { lat: 12, lon: 10 },
  focusZoom: 1,
}

const LONGITUDE_VIEW: LatitudeLongitudeGlobeView = {
  ...PLAIN,
  showEquator: false,
  showPrimeMeridian: true,
  showLatitudeLines: false,
  showLongitudeLines: true,
  degreeLabels: LONGITUDE_LABELS,
}

const GRID_VIEW: LatitudeLongitudeGlobeView = {
  ...PLAIN,
  showPrimeMeridian: true,
  showLongitudeLines: true,
  degreeLabels: GRID_LABELS,
}

export const PIN_LATITUDE: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 50,
  lon: 10,
}

export const PIN_COORDINATES: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 30,
  lon: 30,
}

export const PIN_SOUTH_EAST: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: -20,
  lon: 130,
}

export const PIN_NORTH_WEST: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 40,
  lon: -100,
}

export const OCEAN_QUIZ_POINT: LatLon = { lat: 0, lon: -150 }
export const CONTINENT_QUIZ_POINT: LatLon = { lat: 50, lon: 90 }

export const PIN_TYPE_SOUTH_EAST: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: -30,
  lon: 10,
}

export const PIN_TYPE_NORTH_WEST: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 40,
  lon: -70,
}

export const PIN_TYPE_NORTH_EAST: LatitudeLongitudeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 10,
  lon: 100,
}

export const TREASURE_TARGETS = ["30n-30e", "20s-130e", "40n-100w"] as const

export const TREASURE_POINTS: Record<
  (typeof TREASURE_TARGETS)[number],
  LatLon
> = {
  "30n-30e": { lat: 30, lon: 30 },
  "20s-130e": { lat: -20, lon: 130 },
  "40n-100w": { lat: 40, lon: -100 },
}

export const LATITUDE_LONGITUDE_GLOBE: Record<
  number,
  LatitudeLongitudeGlobeView
> = {
  1: {
    ...GRID_VIEW,
    showLegend: true,
    focusPoint: { lat: 12, lon: 8 },
  },
  2: {
    ...PLAIN,
    accentLines: { latitudes: [0], longitudes: [] },
    focusPoint: { lat: 10, lon: 8 },
  },
  3: {
    ...PLAIN,
    accentLines: { latitudes: [10, 20, 30], longitudes: [] },
    focusPoint: { lat: 22, lon: 8 },
    focusZoom: 0.78,
  },
  4: {
    ...PLAIN,
    focusPoint: { lat: 18, lon: 12 },
    focusZoom: 0.7,
  },
  5: {
    ...PLAIN,
    focusPoint: { lat: -8, lon: 12 },
    focusZoom: 0.7,
  },
  6: {
    ...PLAIN,
    markers: [PIN_LATITUDE],
    focusPoint: { lat: 38, lon: 22 },
    focusZoom: 0.7,
  },
  7: {
    ...LONGITUDE_VIEW,
    accentLines: { latitudes: [], longitudes: [0] },
    focusPoint: { lat: 12, lon: 8 },
  },
  8: {
    ...LONGITUDE_VIEW,
    showAntimeridian: true,
    accentLines: { latitudes: [], longitudes: [10, 20, 30] },
    focusPoint: { lat: 12, lon: 18 },
    focusZoom: 0.78,
  },
  9: {
    ...LONGITUDE_VIEW,
    focusPoint: { lat: 12, lon: 42 },
    focusZoom: 0.7,
  },
  10: {
    ...LONGITUDE_VIEW,
    focusPoint: { lat: 16, lon: -78 },
    focusZoom: 0.7,
  },
  11: {
    ...GRID_VIEW,
    focusPoint: { lat: 12, lon: 8 },
  },
  12: {
    ...GRID_VIEW,
    markers: [PIN_COORDINATES],
    focusPoint: { lat: 18, lon: 18 },
    focusZoom: 0.7,
  },
  13: {
    ...GRID_VIEW,
    markers: [PIN_SOUTH_EAST],
    degreeLabels: gridLabelsNear(112),
    focusPoint: { lat: -8, lon: 112 },
    focusZoom: 0.7,
  },
  14: {
    ...GRID_VIEW,
    markers: [PIN_NORTH_WEST],
    degreeLabels: gridLabelsNear(-82),
    focusPoint: { lat: 28, lon: -82 },
    focusZoom: 0.7,
  },
  15: {
    ...GRID_VIEW,
    showLegend: true,
    focusPoint: { lat: 12, lon: -18 },
    focusZoom: 0.7,
  },
  16: {
    ...GRID_VIEW,
    focusPoint: { lat: 38, lon: 22 },
    focusZoom: 0.7,
  },
  17: {
    ...GRID_VIEW,
    degreeLabels: gridLabelsNear(-38),
    focusPoint: { lat: 2, lon: -38 },
    focusZoom: 0.7,
  },
  18: {
    ...GRID_VIEW,
    degreeLabels: gridLabelsNear(72),
    focusPoint: { lat: -18, lon: 72 },
    focusZoom: 0.7,
  },
  19: {
    ...GRID_VIEW,
    markers: [
      {
        id: "quiz",
        label: "0°, 150° W",
        pin: true,
        ...OCEAN_QUIZ_POINT,
      },
    ],
    degreeLabels: gridLabelsNear(-130),
    focusPoint: { lat: 12, lon: -130 },
    focusZoom: 0.7,
  },
  20: {
    ...GRID_VIEW,
    markers: [
      {
        id: "quiz",
        label: "50° N, 90° E",
        pin: true,
        ...CONTINENT_QUIZ_POINT,
      },
    ],
    degreeLabels: gridLabelsNear(72),
    focusPoint: { lat: 38, lon: 72 },
    focusZoom: 0.7,
  },
  21: {
    ...GRID_VIEW,
    focusPoint: { lat: 18, lon: 18 },
    focusZoom: 0.7,
  },
  22: {
    ...GRID_VIEW,
    markers: [PIN_TYPE_SOUTH_EAST],
    degreeLabels: gridLabelsNear(-8),
    focusPoint: { lat: -18, lon: -8 },
    focusZoom: 0.7,
  },
  23: {
    ...GRID_VIEW,
    markers: [PIN_TYPE_NORTH_WEST],
    degreeLabels: gridLabelsNear(-52),
    focusPoint: { lat: 28, lon: -52 },
    focusZoom: 0.7,
  },
  24: {
    ...GRID_VIEW,
    markers: [PIN_TYPE_NORTH_EAST],
    degreeLabels: gridLabelsNear(82),
    focusPoint: { lat: 8, lon: 82 },
    focusZoom: 0.7,
  },
}

export function snapLatitude(lat: number): number {
  return clampLatitude(Math.round(lat / GRID_STEP_DEG) * GRID_STEP_DEG)
}

export function snapLongitude(lon: number): number {
  const snapped = Math.round(wrapLongitude(lon) / GRID_STEP_DEG) * GRID_STEP_DEG
  return wrapLongitude(snapped)
}

export function snapToGrid(point: LatLon): LatLon {
  return {
    lat: snapLatitude(point.lat),
    lon: snapLongitude(point.lon),
  }
}

export function wrongClickPinLabel(point: LatLon): string {
  return `You: ${formatLatLon(snapToGrid(point))}`
}

export function latitudeLineClick(lat: number, target: number): boolean {
  return Math.abs(lat - target) <= LINE_CLICK_TOLERANCE_DEG
}

export function longitudeLineClick(lon: number, target: number): boolean {
  return longitudeDelta(lon, target) <= LINE_CLICK_TOLERANCE_DEG
}

export function gridPointClick(point: LatLon, target: LatLon): boolean {
  const snapped = snapToGrid(point)
  return (
    snapped.lat === snapLatitude(target.lat) &&
    longitudeDelta(snapped.lon, target.lon) < 0.05
  )
}

export type GridClickTarget =
  | { kind: "latitude"; lat: number }
  | { kind: "longitude"; lon: number }
  | { kind: "point"; point: LatLon }

export function parseGridClickTarget(target: string): GridClickTarget | null {
  if (target === "lat-30n") return { kind: "latitude", lat: 30 }
  if (target === "lat-20s") return { kind: "latitude", lat: -20 }
  if (target === "lon-60e") return { kind: "longitude", lon: 60 }
  if (target === "lon-100w") return { kind: "longitude", lon: -100 }
  if (target === "origin") return { kind: "point", point: { lat: 0, lon: 0 } }
  if (target === "50n-10e")
    return { kind: "point", point: { lat: 50, lon: 10 } }
  if (target === "10s-50w")
    return { kind: "point", point: { lat: -10, lon: -50 } }
  if (target === "30s-90e")
    return { kind: "point", point: { lat: -30, lon: 90 } }
  if (target === "30n-30e")
    return { kind: "point", point: TREASURE_POINTS["30n-30e"] }
  if (target === "20s-130e")
    return { kind: "point", point: TREASURE_POINTS["20s-130e"] }
  if (target === "40n-100w")
    return { kind: "point", point: TREASURE_POINTS["40n-100w"] }
  return null
}

export function matchesGridClick(target: string, point: LatLon): boolean {
  const parsed = parseGridClickTarget(target)
  if (!parsed) return false
  if (parsed.kind === "latitude")
    return latitudeLineClick(point.lat, parsed.lat)
  if (parsed.kind === "longitude") {
    return longitudeLineClick(point.lon, parsed.lon)
  }
  return gridPointClick(point, parsed.point)
}

export function isPointClickTarget(target: string): boolean {
  return parseGridClickTarget(target)?.kind === "point"
}

export function nextTreasureInOrder(
  targets: readonly string[],
  found: readonly string[]
): string | null {
  return targets.find((id) => !found.includes(id)) ?? null
}

export function treasureMarkers(
  found: readonly string[]
): LatitudeLongitudeMarker[] {
  return found.flatMap((id) => {
    const parsed = parseGridClickTarget(id)
    if (!parsed || parsed.kind !== "point") return []
    return [
      {
        id,
        label: formatLatLon(parsed.point),
        pin: true,
        ...parsed.point,
      },
    ]
  })
}

export function foundAccentLines(
  found: readonly string[],
  current: LatitudeLongitudeAccentLines
): LatitudeLongitudeAccentLines {
  const latitudes = [...current.latitudes]
  const longitudes = [...current.longitudes]
  for (const id of found) {
    const parsed = parseGridClickTarget(id)
    if (!parsed) continue
    if (parsed.kind === "latitude" && !latitudes.includes(parsed.lat)) {
      latitudes.push(parsed.lat)
    }
    if (parsed.kind === "longitude" && !longitudes.includes(parsed.lon)) {
      longitudes.push(parsed.lon)
    }
  }
  return { latitudes, longitudes }
}

export function degreeLabelText(
  kind: "latitude" | "longitude",
  value: number
): string {
  return kind === "latitude" ? formatLatitude(value) : formatLongitude(value)
}

const TYPED_COORDINATE_PATTERN = /^(\d+)\s*°?\s*([nsew])$/i

export function parseTypedCoordinate(
  raw: string,
  kind: "latitude" | "longitude"
): number | null {
  const match = raw.trim().match(TYPED_COORDINATE_PATTERN)
  if (!match) return null
  const abs = Number(match[1])
  const direction = match[2]!.toLowerCase()
  if (kind === "latitude") {
    if (direction !== "n" && direction !== "s") return null
    if (abs > 90) return null
    return direction === "s" ? -abs : abs
  }
  if (direction !== "e" && direction !== "w") return null
  if (abs > 180) return null
  return direction === "w" ? -abs : abs
}

export function matchesTypedCoordinates(
  latText: string,
  lonText: string,
  target: LatLon
): boolean {
  const lat = parseTypedCoordinate(latText, "latitude")
  const lon = parseTypedCoordinate(lonText, "longitude")
  if (lat == null || lon == null) return false
  return lat === target.lat && longitudeDelta(lon, target.lon) < 0.05
}

export const LATITUDE_LONGITUDE_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "An address for every place",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "You already know that every place is in two hemispheres. A hemisphere is very big, but there's something more precise. We use ",
          },
          { kind: "keyword", word: "latitude" },
          { kind: "text", text: " and " },
          { kind: "keyword", word: "longitude" },
          {
            kind: "text",
            text: " to tell exactly where a place is.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "The latitude lines",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The " },
          { kind: "keyword", word: "latitude" },
          {
            kind: "text",
            text: " lines go east and west around Earth. They tell how far north or south of the equator a place is. The equator is 0°.",
          },
        ],
      },
      {
        pieces: [
          {
            kind: "text",
            text: "Think of a ladder. The latitude lines are like the rungs. Latitude is flatitude: flat lines.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "Counting in degrees",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The ° sign means " },
          { kind: "keyword", word: "degree" },
          {
            kind: "text",
            text: ". Each latitude line is 10° from the next. Count up from the equator. N means north. S means south. The North Pole is 90° N.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
    title: "Find 30° N",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the latitude line at 30° N.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 30° N is three latitude lines north of the equator.",
          },
        ],
      },
    ],
    hints: [
      "Start at the equator and count three latitude lines toward the North Pole.",
    ],
    task: { type: "click", target: "lat-30n" },
  },
  {
    id: 5,
    title: "Find 20° S",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the latitude line at 20° S.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 20° S is two latitude lines south of the equator.",
          },
        ],
      },
    ],
    hints: [
      "Start at the equator and count two latitude lines toward the South Pole.",
    ],
    task: { type: "click", target: "lat-20s" },
  },
  {
    id: 6,
    title: "How far north?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Pin A sits on a latitude line. How far north is pin A?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is five latitude lines north of the equator, so it is at 50° N.",
          },
        ],
      },
    ],
    hints: ["Count the latitude lines from the equator up to pin A."],
    task: {
      type: "choice",
      answer: "50° N",
      options: ["40° N", "50° N", "50° S"],
    },
  },
  {
    id: 7,
    title: "The longitude lines",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The " },
          { kind: "keyword", word: "longitude" },
          {
            kind: "text",
            text: " lines run from the North Pole to the South Pole. They tell how far east or west of the prime meridian a place is. The prime meridian is 0°.",
          },
        ],
      },
      {
        pieces: [
          {
            kind: "text",
            text: "Think of the ladder again. The latitude lines are the flat rungs. The longitude lines are the long sides.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "East and west",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Each longitude line is 10° from the next. Count by 10° to the east or to the west. E means east. W means west. The far side of Earth is 180°.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 9,
    title: "Find 60° E",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the longitude line at 60° E.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 60° E is six longitude lines east of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Keep the yellow prime meridian in front of you, then count six longitude lines to the right.",
    ],
    task: { type: "click", target: "lon-60e" },
  },
  {
    id: 10,
    title: "Find 100° W",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the longitude line at 100° W.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 100° W is ten longitude lines west of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Start at the prime meridian and count ten longitude lines to the west.",
    ],
    task: { type: "click", target: "lon-100w" },
  },
  {
    id: 11,
    title: "Which lines?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which lines tell how far north or south a place is?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The latitude lines tell how far north or south a place is.",
          },
        ],
      },
    ],
    hints: ["The latitude lines go east and west, parallel to the equator."],
    task: {
      type: "choice",
      answer: "Latitude",
      options: ["Longitude", "Latitude", "The 180° line"],
    },
  },
  {
    id: 12,
    title: "Coordinates",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The two numbers together are " },
          { kind: "keyword", word: "coordinates" },
          {
            kind: "text",
            text: ". Latitude comes first. Pin A is at 30° N, 30° E.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 13,
    title: "Where is pin A?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "What are the coordinates of pin A?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is at 20° S, 130° E.",
          },
        ],
      },
    ],
    hints: ["Read the latitude first, then the longitude."],
    task: {
      type: "choice",
      answer: "20° S, 130° E",
      options: ["20° N, 130° E", "20° S, 130° E", "20° S, 130° W"],
    },
  },
  {
    id: 14,
    title: "Where is pin A?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "What are the coordinates of pin A?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is at 40° N, 100° W.",
          },
        ],
      },
    ],
    hints: ["Pin A is north of the equator and west of the prime meridian."],
    task: {
      type: "choice",
      answer: "40° N, 100° W",
      options: ["40° N, 100° E", "40° N, 100° W", "40° S, 100° W"],
    },
  },
  {
    id: 15,
    title: "Find 0°, 0°",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the place at 0° latitude and 0° longitude.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 0°, 0° is where the equator and the prime meridian cross.",
          },
        ],
      },
    ],
    hints: ["Look where the red equator and the yellow prime meridian cross."],
    task: { type: "click", target: "origin" },
  },
  {
    id: 16,
    title: "Find 50° N, 10° E",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the place at 50° N, 10° E.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 50° N, 10° E is five latitude lines north of the equator and one longitude line east of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Count five latitude lines north of the equator and one longitude line east of the prime meridian.",
    ],
    task: { type: "click", target: "50n-10e" },
  },
  {
    id: 17,
    title: "Find 10° S, 50° W",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the place at 10° S, 50° W.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 10° S, 50° W is one latitude line south of the equator and five longitude lines west of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Count one latitude line south of the equator and five longitude lines west of the prime meridian.",
    ],
    task: { type: "click", target: "10s-50w" },
  },
  {
    id: 18,
    title: "Find 30° S, 90° E",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the place at 30° S, 90° E.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 30° S, 90° E is three latitude lines south of the equator and nine longitude lines east of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Count three latitude lines south of the equator and nine longitude lines east of the prime meridian.",
    ],
    task: { type: "click", target: "30s-90e" },
  },
  {
    id: 19,
    title: "Which ocean?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which ocean is at 0°, 150° W?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 0°, 150° W is in the Pacific Ocean.",
          },
        ],
      },
    ],
    hints: [
      "0° is the equator. 150° W is far west of the prime meridian, in the huge ocean between Asia and the Americas.",
    ],
    task: {
      type: "choice",
      answer: "Pacific Ocean",
      options: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean"],
    },
  },
  {
    id: 20,
    title: "Which continent?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which continent is at 50° N, 90° E?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. 50° N, 90° E is in Asia.",
          },
        ],
      },
    ],
    hints: ["50° N is north of the equator. 90° E is east of Europe."],
    task: {
      type: "choice",
      answer: "Asia",
      options: ["Europe", "Asia", "North America"],
    },
  },
  {
    id: 21,
    title: "Treasure hunt",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click these places in order: 30° N, 30° E, then 20° S, 130° E, then 40° N, 100° W. A pin will appear at each place you find.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "You found all three places.",
          },
        ],
      },
    ],
    hints: [
      "Start with 30° N, 30° E. Count three latitude lines north of the equator and three longitude lines east of the prime meridian.",
      "Next find 20° S, 130° E, then 40° N, 100° W.",
    ],
    task: {
      type: "click-order",
      targets: [...TREASURE_TARGETS],
    },
  },
  {
    id: 22,
    title: "Where is pin A?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Where is pin A? Type the number and the letter.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is at 30° S, 10° E.",
          },
        ],
      },
    ],
    hints: [
      "Read the latitude first, then the longitude. Include N, S, E, or W.",
    ],
    task: { type: "type-coordinates", lat: -30, lon: 10 },
  },
  {
    id: 23,
    title: "Where is pin A?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Where is pin A? Type the number and the letter.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is at 40° N, 70° W.",
          },
        ],
      },
    ],
    hints: [
      "Pin A is north of the equator and west of the prime meridian. Type the number and the letter.",
    ],
    task: { type: "type-coordinates", lat: 40, lon: -70 },
  },
  {
    id: 24,
    title: "Where is pin A?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Where is pin A? Type the number and the letter.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is at 10° N, 100° E.",
          },
        ],
      },
    ],
    hints: [
      "Pin A is north of the equator and east of the prime meridian. Type the number and the letter.",
    ],
    task: { type: "type-coordinates", lat: 10, lon: 100 },
  },
]
