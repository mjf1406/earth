import {
  OCEAN_CENTERS,
  wrapLongitude,
  type LatLon,
  type OceanId,
} from "./geo-math"

export type OceanFacts = {
  id: OceanId
  areaMillionKm2: number
  description: string
  deepestName: string
  deepestDepthM: number
  deepestPoint: LatLon
  coldestTempC: number
  warmestTempC: number
  focus: LatLon
}

/**
 * CIA World Factbook areas and lowest points, rounded for classroom use.
 * Coldest and warmest sea-surface temperatures are documented measurements
 * from anywhere in each classroom ocean, including named seas this app
 * assigns to that ocean, rounded for classroom use.
 */
export const OCEAN_FACTS: Record<OceanId, OceanFacts> = {
  pacific: {
    id: "pacific",
    areaMillionKm2: 168.7,
    description:
      "The Pacific Ocean is the largest ocean. It lies between Asia and Australia on one side and the Americas on the other.",
    deepestName: "Mariana Trench",
    deepestDepthM: 10900,
    deepestPoint: { lat: 11.4, lon: 142.6 },
    coldestTempC: -2,
    warmestTempC: 32,
    focus: OCEAN_CENTERS.pacific,
  },
  atlantic: {
    id: "atlantic",
    areaMillionKm2: 85.1,
    description:
      "The Atlantic Ocean is the second largest ocean. It lies between the Americas and Europe and Africa.",
    deepestName: "Puerto Rico Trench",
    deepestDepthM: 8600,
    deepestPoint: { lat: 19.7, lon: -67.3 },
    coldestTempC: -2,
    warmestTempC: 32,
    focus: OCEAN_CENTERS.atlantic,
  },
  indian: {
    id: "indian",
    areaMillionKm2: 70.6,
    description:
      "The Indian Ocean is the third largest ocean. It lies south of Asia, between Africa and Australia.",
    deepestName: "Java Trench",
    deepestDepthM: 7200,
    deepestPoint: { lat: -11.1, lon: 114.9 },
    coldestTempC: -1,
    warmestTempC: 38,
    focus: OCEAN_CENTERS.indian,
  },
  southern: {
    id: "southern",
    areaMillionKm2: 22.0,
    description:
      "The Southern Ocean circles Antarctica near the South Pole. It is the fourth largest ocean.",
    deepestName: "South Sandwich Trench",
    deepestDepthM: 7400,
    deepestPoint: { lat: -60.3, lon: -25 },
    coldestTempC: -2,
    warmestTempC: 4,
    focus: OCEAN_CENTERS.southern,
  },
  arctic: {
    id: "arctic",
    areaMillionKm2: 15.6,
    description:
      "The Arctic Ocean is the smallest ocean. It sits around the North Pole.",
    deepestName: "Molloy Deep",
    deepestDepthM: 5600,
    deepestPoint: { lat: 79.1, lon: 2.8 },
    coldestTempC: -2,
    warmestTempC: 12,
    focus: OCEAN_CENTERS.arctic,
  },
}

export const OCEAN_SIZE_ORDER: OceanId[] = [
  "pacific",
  "atlantic",
  "indian",
  "southern",
  "arctic",
]

export const ARCTIC_OCEAN_MIN_LAT = 66
export const SOUTHERN_OCEAN_MAX_LAT = -60

type DividerPoint = { lat: number; lon: number }

/** Pacific is west of this line; Atlantic is east of it, through the Americas. */
const AMERICAS_DIVIDER: DividerPoint[] = [
  { lat: 66, lon: -168 },
  { lat: 60, lon: -140 },
  { lat: 55, lon: -132 },
  { lat: 50, lon: -128 },
  { lat: 40, lon: -120 },
  { lat: 30, lon: -112 },
  { lat: 23, lon: -105 },
  { lat: 15, lon: -92 },
  { lat: 10, lon: -82 },
  { lat: 8, lon: -79 },
  { lat: 0, lon: -78 },
  { lat: -15, lon: -72 },
  { lat: -30, lon: -70 },
  { lat: -45, lon: -72 },
  { lat: -52, lon: -70 },
  { lat: -56, lon: -66 },
  { lat: -60, lon: -67 },
]

/**
 * Indian Ocean is west of this line; Pacific is east of it, along Indonesia
 * and Australia. North of 30° the Indian Ocean is not used.
 */
const INDONESIA_AUSTRALIA_DIVIDER: DividerPoint[] = [
  { lat: 30, lon: 100 },
  { lat: 20, lon: 102 },
  { lat: 10, lon: 100 },
  { lat: 5, lon: 104 },
  { lat: 0, lon: 105 },
  { lat: -5, lon: 108 },
  { lat: -8, lon: 118 },
  { lat: -12, lon: 128 },
  { lat: -20, lon: 132 },
  { lat: -30, lon: 140 },
  { lat: -35, lon: 147 },
  { lat: -60, lon: 147 },
]

const AFRICA_INDIAN_DIVIDER_LON = 20
const INDIAN_OCEAN_MAX_LAT = 30

function interpolateDivider(points: DividerPoint[], lat: number): number {
  const first = points[0]!
  const last = points[points.length - 1]!
  if (lat >= first.lat) return first.lon
  if (lat <= last.lat) return last.lon
  for (let index = 0; index < points.length - 1; index += 1) {
    const high = points[index]!
    const low = points[index + 1]!
    if (lat <= high.lat && lat >= low.lat) {
      const span = high.lat - low.lat || 1
      const t = (high.lat - lat) / span
      return high.lon + (low.lon - high.lon) * t
    }
  }
  return last.lon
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

function inHudsonBay(lat: number, lon: number): boolean {
  return inBox(lat, lon, 51, 66, -95, -77)
}

function inMediterraneanOrBlackSea(lat: number, lon: number): boolean {
  if (inBox(lat, lon, 30, 46, -6, 36.5)) return true
  return inBox(lat, lon, 40.8, 47.3, 27.3, 41.8)
}

function inRedSea(lat: number, lon: number): boolean {
  return inBox(lat, lon, 12.4, 30.1, 32.2, 43.6)
}

/**
 * Classroom ocean regions for water clicks.
 * Land clicks are handled separately from country shapes.
 */
export function oceanFromLatLon(lat: number, lon: number): OceanId {
  const wrapped = wrapLongitude(lon)
  if (lat >= ARCTIC_OCEAN_MIN_LAT) return "arctic"
  if (lat <= SOUTHERN_OCEAN_MAX_LAT) return "southern"
  if (inHudsonBay(lat, wrapped)) return "arctic"
  if (inMediterraneanOrBlackSea(lat, wrapped)) return "atlantic"
  if (inRedSea(lat, wrapped)) return "indian"

  const americasLon = interpolateDivider(AMERICAS_DIVIDER, lat)
  if (wrapped < americasLon) return "pacific"

  if (lat <= INDIAN_OCEAN_MAX_LAT) {
    const asiaLon = interpolateDivider(INDONESIA_AUSTRALIA_DIVIDER, lat)
    if (wrapped >= AFRICA_INDIAN_DIVIDER_LON && wrapped < asiaLon) {
      return "indian"
    }
    if (wrapped >= asiaLon) return "pacific"
  }

  if (wrapped >= AFRICA_INDIAN_DIVIDER_LON) return "pacific"
  return "atlantic"
}

export function formatOceanArea(areaMillionKm2: number): string {
  return `${areaMillionKm2.toFixed(1)} million km²`
}

export function formatOceanDepth(depthM: number): string {
  return `about ${depthM.toLocaleString("en-US")} m`
}

export function formatOceanTemp(tempC: number): string {
  return `about ${tempC}°C`
}

const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
]
const TEENS = [
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
]
const TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
]

function integerToWords(value: number): string {
  if (value < 10) return ONES[value]!
  if (value < 20) return TEENS[value - 10]!
  if (value < 100) {
    const ten = TENS[Math.floor(value / 10)]!
    const one = value % 10
    return one === 0 ? ten : `${ten}-${ONES[one]!}`
  }
  const hundred = Math.floor(value / 100)
  const rest = value % 100
  return rest === 0
    ? `${ONES[hundred]!} hundred`
    : `${ONES[hundred]!} hundred ${integerToWords(rest)}`
}

function numberToWords(value: number, forceTenth = false): string {
  const sign = value < 0 ? "minus " : ""
  const abs = Math.abs(value)
  const whole = Math.trunc(abs)
  const tenth = Math.round((abs - whole) * 10)
  if (!forceTenth && tenth === 0 && Number.isInteger(value)) {
    return `${sign}${integerToWords(whole)}`
  }
  return `${sign}${integerToWords(whole)} point ${ONES[tenth]!}`
}

export function readOceanArea(areaMillionKm2: number): string {
  return `${numberToWords(Number(areaMillionKm2.toFixed(1)), true)} million kilometers squared`
}

export function readOceanTemp(tempC: number): string {
  return `about ${numberToWords(tempC)} degrees Celsius`
}

const STANDARD_ATMOSPHERE_PA = 101_325
const GRAVITY_M_S2 = 9.80665
const ELEPHANT_KG = 6_000
const DINNER_PLATE_RADIUS_M = 0.125
const DINNER_PLATE_AREA_M2 = Math.PI * DINNER_PLATE_RADIUS_M ** 2

/** Absolute pressure: 1 atm of air, plus about 1 atm for every 10 m of seawater. */
function oceanPressureAtmExact(depthM: number): number {
  return 1 + depthM / 10
}

export function oceanPressureAtm(depthM: number): number {
  return Math.round(oceanPressureAtmExact(depthM) / 10) * 10
}

export function oceanPressureElephantsOnPlate(depthM: number): number {
  const forceN =
    oceanPressureAtmExact(depthM) *
    STANDARD_ATMOSPHERE_PA *
    DINNER_PLATE_AREA_M2
  const elephants = forceN / GRAVITY_M_S2 / ELEPHANT_KG
  return Math.round(elephants / 10) * 10
}

export function formatOceanPressure(atm: number): string {
  return `about ${atm.toLocaleString("en-US")} atmospheres`
}
