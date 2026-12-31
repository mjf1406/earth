import {
  longitudeDelta,
  nearestNamedLine,
  wrapLongitude,
  type LatLon,
  type NamedLineId,
} from "./geo-math"

/**
 * Classroom International Date Line, north to south.
 * The path follows 180° in open ocean and bends around Russia, the
 * Aleutians, Kiribati, Samoa, Fiji, Tonga, and New Zealand.
 */
export const INTERNATIONAL_DATE_LINE: LatLon[] = [
  { lat: 90, lon: 180 },
  { lat: 75, lon: 180 },
  { lat: 68, lon: -169 },
  { lat: 65, lon: -169 },
  { lat: 53, lon: 168 },
  { lat: 48, lon: 180 },
  { lat: 8, lon: 180 },
  { lat: 5, lon: -164 },
  { lat: 2, lon: -158 },
  { lat: -2, lon: -151 },
  { lat: -8, lon: -151 },
  { lat: -10, lon: -157 },
  { lat: -8, lon: -178 },
  { lat: -14, lon: -171 },
  { lat: -22, lon: -172 },
  { lat: -45, lon: -173 },
  { lat: -52, lon: 180 },
  { lat: -90, lon: 180 },
]

function shortLongitudeDelta(from: number, to: number) {
  let delta = to - from
  while (delta > 180) delta -= 360
  while (delta < -180) delta += 360
  return delta
}

export function densifyLatLonPath(points: LatLon[], maxStepDeg = 2): LatLon[] {
  if (points.length === 0) return []
  const dense: LatLon[] = []
  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index]!
    const end = points[index + 1]!
    const lonDelta = shortLongitudeDelta(start.lon, end.lon)
    const latDelta = end.lat - start.lat
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(lonDelta), Math.abs(latDelta)) / maxStepDeg)
    )
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps
      dense.push({
        lat: start.lat + latDelta * t,
        lon: wrapLongitude(start.lon + lonDelta * t),
      })
    }
  }
  dense.push(points[points.length - 1]!)
  return dense
}

export const INTERNATIONAL_DATE_LINE_PATH = densifyLatLonPath(
  INTERNATIONAL_DATE_LINE
)

export function distanceToDateLine(point: LatLon): number {
  let best = Infinity
  for (const sample of INTERNATIONAL_DATE_LINE_PATH) {
    const meanLat = ((point.lat + sample.lat) / 2) * (Math.PI / 180)
    const eastWest = longitudeDelta(point.lon, sample.lon) * Math.cos(meanLat)
    const northSouth = point.lat - sample.lat
    best = Math.min(best, Math.hypot(eastWest, northSouth))
  }
  return best
}

export function dateLineLongitudeNear(lat: number): number | null {
  let bestLat = Infinity
  let lon: number | null = null
  for (const sample of INTERNATIONAL_DATE_LINE_PATH) {
    const delta = Math.abs(sample.lat - lat)
    if (delta < bestLat) {
      bestLat = delta
      lon = sample.lon
    }
  }
  return lon
}

export function nearestNamedLineOnGlobe(
  point: LatLon,
  toleranceDeg: number
): NamedLineId | null {
  return nearestNamedLine(point, toleranceDeg, distanceToDateLine(point))
}
