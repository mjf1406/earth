import {
  continentFromNaturalEarth,
  pointInRing,
  type ContinentId,
  type LatLon,
  type OceanId,
} from "./geo-math"
import {
  pointInPolygons,
  polygonsFromGeometry,
  type LandPolygon,
  type LonLat,
} from "./land"
import { oceanFromLatLon } from "./oceans"

export type CountryFeature = {
  name: string
  continent: ContinentId | null
  rings: Array<Array<[number, number]>>
  polygons: LandPolygon[]
}

type GeoJsonGeometry =
  | { type: "Polygon"; coordinates: number[][][] }
  | { type: "MultiPolygon"; coordinates: number[][][][] }

type GeoJsonFeature = {
  properties: {
    NAME?: string
    ADMIN?: string
    CONTINENT?: string
  }
  geometry: GeoJsonGeometry | null
}

/** Natural Earth tags some islands as open-ocean; keep classroom continent clicks on land. */
const SEVEN_SEAS_CONTINENT: Record<string, ContinentId> = {
  "S. Geo. and the Is.": "south-america",
  "Br. Indian Ocean Ter.": "asia",
  "Saint Helena": "africa",
  Seychelles: "africa",
  Mauritius: "africa",
  Maldives: "asia",
  "Fr. S. Antarctic Lands": "antarctica",
  "Heard I. and McDonald Is.": "australia",
}

export type GeoJsonCollection = {
  features: GeoJsonFeature[]
}

/** Natural Earth 110m Morocco / W. Sahara share this colonial parallel. */
const WESTERN_SAHARA_BORDER_LAT = 27.656426
const RING_EPS = 1e-9

/** Classroom maps put European Russia west of the Urals and Asian Russia east of them. */
const URAL_LON = 60
/** French Guiana sits west of this line; metropolitan France and Corsica sit east of it. */
const FRENCH_GUIANA_MAX_LON = -20

function samePoint(a: LonLat, b: LonLat): boolean {
  return Math.abs(a[0] - b[0]) < RING_EPS && Math.abs(a[1] - b[1]) < RING_EPS
}

function openRing(ring: LonLat[]): LonLat[] {
  if (ring.length === 0) return []
  const first = ring[0]!
  const last = ring[ring.length - 1]!
  return samePoint(first, last) ? ring.slice(0, -1) : ring.slice()
}

function closeLonLatRing(ring: LonLat[]): LonLat[] {
  const open = openRing(ring)
  if (open.length === 0) return []
  const first = open[0]!
  return [...open, [first[0], first[1]]]
}

function dedupeRing(ring: LonLat[]): LonLat[] {
  const open = openRing(ring)
  const next: LonLat[] = []
  for (const point of open) {
    const prev = next[next.length - 1]
    if (!prev || !samePoint(prev, point)) next.push(point)
  }
  if (next.length > 1 && samePoint(next[0]!, next[next.length - 1]!)) {
    next.pop()
  }
  return closeLonLatRing(next)
}

function ringFromCoords(ring: number[][]): LonLat[] {
  return ring.map((pair) => [pair[0] ?? 0, pair[1] ?? 0] as LonLat)
}

function polygonOuterRing(geometry: GeoJsonGeometry): LonLat[] | null {
  if (geometry.type === "Polygon") {
    const ring = geometry.coordinates[0]
    return ring ? ringFromCoords(ring) : null
  }
  const ring = geometry.coordinates[0]?.[0]
  return ring ? ringFromCoords(ring) : null
}

function polygonFromOuterRing(ring: LonLat[]): GeoJsonGeometry {
  return {
    type: "Polygon",
    coordinates: [closeLonLatRing(ring).map((pair) => [pair[0], pair[1]])],
  }
}

function latSide(point: LonLat, lat: number, keepNorth: boolean): boolean {
  return keepNorth ? point[1] >= lat - RING_EPS : point[1] <= lat + RING_EPS
}

function intersectAtLat(a: LonLat, b: LonLat, lat: number): LonLat {
  if (Math.abs(a[1] - lat) < RING_EPS) return [a[0], lat]
  if (Math.abs(b[1] - lat) < RING_EPS) return [b[0], lat]
  const t = (lat - a[1]) / (b[1] - a[1])
  return [a[0] + (b[0] - a[0]) * t, lat]
}

function clipRingByLat(
  ring: LonLat[],
  lat: number,
  keepNorth: boolean
): LonLat[] {
  const source = openRing(ring)
  if (source.length === 0) return []
  const clipped: LonLat[] = []
  for (let index = 0; index < source.length; index += 1) {
    const current = source[index]!
    const previous = source[(index + source.length - 1) % source.length]!
    const currentIn = latSide(current, lat, keepNorth)
    const previousIn = latSide(previous, lat, keepNorth)
    if (currentIn) {
      if (!previousIn) clipped.push(intersectAtLat(previous, current, lat))
      clipped.push([current[0], current[1]])
    } else if (previousIn) {
      clipped.push(intersectAtLat(previous, current, lat))
    }
  }
  return dedupeRing(clipped)
}

function lonSide(point: LonLat, lon: number, keepWest: boolean): boolean {
  return keepWest ? point[0] <= lon + RING_EPS : point[0] >= lon - RING_EPS
}

function intersectAtLon(a: LonLat, b: LonLat, lon: number): LonLat {
  if (Math.abs(a[0] - lon) < RING_EPS) return [lon, a[1]]
  if (Math.abs(b[0] - lon) < RING_EPS) return [lon, b[1]]
  const t = (lon - a[0]) / (b[0] - a[0])
  return [lon, a[1] + (b[1] - a[1]) * t]
}

function clipRingByLon(
  ring: LonLat[],
  lon: number,
  keepWest: boolean
): LonLat[] {
  const source = openRing(ring)
  if (source.length === 0) return []
  const clipped: LonLat[] = []
  for (let index = 0; index < source.length; index += 1) {
    const current = source[index]!
    const previous = source[(index + source.length - 1) % source.length]!
    const currentIn = lonSide(current, lon, keepWest)
    const previousIn = lonSide(previous, lon, keepWest)
    if (currentIn) {
      if (!previousIn) clipped.push(intersectAtLon(previous, current, lon))
      clipped.push([current[0], current[1]])
    } else if (previousIn) {
      clipped.push(intersectAtLon(previous, current, lon))
    }
  }
  return dedupeRing(clipped)
}

function pointKey(point: LonLat): string {
  return `${point[0].toFixed(6)},${point[1].toFixed(6)}`
}

function edgeKey(a: LonLat, b: LonLat): string {
  const left = pointKey(a)
  const right = pointKey(b)
  return left < right ? `${left}|${right}` : `${right}|${left}`
}

function ringEdges(ring: LonLat[]): Array<[LonLat, LonLat]> {
  const open = openRing(ring)
  const edges: Array<[LonLat, LonLat]> = []
  for (let index = 0; index < open.length; index += 1) {
    edges.push([open[index]!, open[(index + 1) % open.length]!])
  }
  return edges
}

function unionRingsSharingEdges(
  aRing: LonLat[],
  bRing: LonLat[]
): LonLat[] | null {
  const edges = [...ringEdges(aRing), ...ringEdges(bRing)]
  const counts = new Map<string, number>()
  for (const [start, end] of edges) {
    const key = edgeKey(start, end)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const kept = edges.filter(
    ([start, end]) => counts.get(edgeKey(start, end)) === 1
  )
  if (kept.length < 3) return null

  const adjacency = new Map<string, string[]>()
  const points = new Map<string, LonLat>()
  for (const [start, end] of kept) {
    const startKey = pointKey(start)
    const endKey = pointKey(end)
    points.set(startKey, start)
    points.set(endKey, end)
    const startLinks = adjacency.get(startKey) ?? []
    const endLinks = adjacency.get(endKey) ?? []
    startLinks.push(endKey)
    endLinks.push(startKey)
    adjacency.set(startKey, startLinks)
    adjacency.set(endKey, endLinks)
  }
  if ([...adjacency.values()].some((links) => links.length !== 2)) return null

  const startKey = pointKey(kept[0]![0])
  const ring: LonLat[] = [points.get(startKey)!]
  let previous: string | null = null
  let current = startKey
  for (let step = 0; step < kept.length + 2; step += 1) {
    const next = (adjacency.get(current) ?? []).find((key) => key !== previous)
    if (!next) return null
    if (next === startKey) {
      ring.push(points.get(startKey)!)
      return ring.length >= 4 ? ring : null
    }
    ring.push(points.get(next)!)
    previous = current
    current = next
  }
  return null
}

function featureName(feature: GeoJsonFeature): string {
  return feature.properties.NAME ?? feature.properties.ADMIN ?? "Unknown"
}

function polygonMaxLon(polygon: LandPolygon): number {
  let max = -Infinity
  for (const point of polygon.outer) {
    if (point[0] > max) max = point[0]
  }
  return max
}

function polygonMinLon(polygon: LandPolygon): number {
  let min = Infinity
  for (const point of polygon.outer) {
    if (point[0] < min) min = point[0]
  }
  return min
}

function clipPolygonByLon(
  polygon: LandPolygon,
  lon: number,
  keepWest: boolean
): LandPolygon | null {
  const outer = clipRingByLon(polygon.outer, lon, keepWest)
  if (outer.length < 4) return null
  const holes = polygon.holes
    .map((hole) => clipRingByLon(hole, lon, keepWest))
    .filter((hole) => hole.length >= 4)
  return { outer, holes }
}

function ringsFromPolygons(
  polygons: LandPolygon[]
): Array<Array<[number, number]>> {
  return polygons.flatMap((polygon) => [polygon.outer, ...polygon.holes])
}

function countryFromPolygons(
  name: string,
  continent: ContinentId | null,
  polygons: LandPolygon[]
): CountryFeature {
  return {
    name,
    continent,
    rings: ringsFromPolygons(polygons),
    polygons,
  }
}

/**
 * Natural Earth tags all of Russia as Europe and French Guiana as France.
 * Classroom continents split Russia at the Urals and put French Guiana in South America.
 */
function splitClassroomContinents(
  countries: CountryFeature[]
): CountryFeature[] {
  const next: CountryFeature[] = []
  for (const country of countries) {
    if (country.name === "Russia") {
      const europe: LandPolygon[] = []
      const asia: LandPolygon[] = []
      for (const polygon of country.polygons) {
        if (polygonMaxLon(polygon) < 0) {
          asia.push(polygon)
          continue
        }
        if (polygonMaxLon(polygon) <= URAL_LON + RING_EPS) {
          europe.push(polygon)
          continue
        }
        if (polygonMinLon(polygon) >= URAL_LON - RING_EPS) {
          asia.push(polygon)
          continue
        }
        const west = clipPolygonByLon(polygon, URAL_LON, true)
        const east = clipPolygonByLon(polygon, URAL_LON, false)
        if (west) europe.push(west)
        if (east) asia.push(east)
      }
      if (europe.length > 0) {
        next.push(countryFromPolygons("Russia", "europe", europe))
      }
      if (asia.length > 0) {
        next.push(countryFromPolygons("Russia", "asia", asia))
      }
      continue
    }
    if (country.name === "France") {
      const europe: LandPolygon[] = []
      const guiana: LandPolygon[] = []
      for (const polygon of country.polygons) {
        if (polygonMaxLon(polygon) < FRENCH_GUIANA_MAX_LON) guiana.push(polygon)
        else europe.push(polygon)
      }
      if (europe.length > 0) {
        next.push(countryFromPolygons("France", "europe", europe))
      }
      if (guiana.length > 0) {
        next.push(countryFromPolygons("French Guiana", "south-america", guiana))
      }
      continue
    }
    next.push(country)
  }
  return next
}

/** Natural Earth splits these along the jagged sand wall; classroom maps use the straight colonial border. */
function rewriteMoroccoWesternSaharaBorders(features: GeoJsonFeature[]): void {
  const morocco = features.find((feature) => featureName(feature) === "Morocco")
  const westernSahara = features.find(
    (feature) => featureName(feature) === "W. Sahara"
  )
  if (!morocco?.geometry || !westernSahara?.geometry) return

  const moroccoRing = polygonOuterRing(morocco.geometry)
  const saharaRing = polygonOuterRing(westernSahara.geometry)
  if (!moroccoRing || !saharaRing) return

  const moroccoNorth = clipRingByLat(
    moroccoRing,
    WESTERN_SAHARA_BORDER_LAT,
    true
  )
  const moroccoSouth = clipRingByLat(
    moroccoRing,
    WESTERN_SAHARA_BORDER_LAT,
    false
  )
  const saharaSouth = clipRingByLat(
    saharaRing,
    WESTERN_SAHARA_BORDER_LAT,
    false
  )
  const union = unionRingsSharingEdges(moroccoSouth, saharaSouth)
  if (!union || moroccoNorth.length < 4) return

  morocco.geometry = polygonFromOuterRing(moroccoNorth)
  westernSahara.geometry = polygonFromOuterRing(union)
}

function ringsFromGeometry(
  geometry: GeoJsonGeometry
): Array<Array<[number, number]>> {
  if (geometry.type === "Polygon") {
    return geometry.coordinates.map((ring) =>
      ring.map((pair) => [pair[0] ?? 0, pair[1] ?? 0] as [number, number])
    )
  }

  return geometry.coordinates.flatMap((polygon) =>
    polygon.map((ring) =>
      ring.map((pair) => [pair[0] ?? 0, pair[1] ?? 0] as [number, number])
    )
  )
}

export function parseCountries(
  collection: GeoJsonCollection
): CountryFeature[] {
  const features = collection.features.map((feature) => ({
    properties: feature.properties,
    geometry: feature.geometry,
  }))
  rewriteMoroccoWesternSaharaBorders(features)

  const countries: CountryFeature[] = []
  for (const feature of features) {
    if (!feature.geometry) continue
    const continentName = feature.properties.CONTINENT ?? ""
    const name = featureName(feature)
    countries.push({
      name,
      continent:
        continentFromNaturalEarth(continentName) ??
        SEVEN_SEAS_CONTINENT[name] ??
        null,
      rings: ringsFromGeometry(feature.geometry),
      polygons: polygonsFromGeometry(feature.geometry),
    })
  }
  return splitClassroomContinents(countries)
}

export function parseClassroomCountries(
  base: GeoJsonCollection,
  extras: GeoJsonCollection
): CountryFeature[] {
  return parseCountries({
    features: [...base.features, ...extras.features],
  })
}

function ringSpan(ring: Array<[number, number]>): number {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const [lon, lat] of ring) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return Math.max(0, maxLon - minLon) * Math.max(0, maxLat - minLat)
}

function polygonSamplePoint(polygon: LandPolygon): LatLon | null {
  const ring = polygon.outer
  if (ring.length === 0) return null
  const first = ring[0]!
  const last = ring[ring.length - 1]!
  const open =
    first[0] === last[0] && first[1] === last[1] ? ring.slice(0, -1) : ring
  if (open.length === 0) return null
  let lon = 0
  let lat = 0
  for (const pair of open) {
    lon += pair[0]
    lat += pair[1]
  }
  const centroid = { lon: lon / open.length, lat: lat / open.length }
  if (pointInPolygons([polygon], centroid.lon, centroid.lat)) return centroid
  for (const pair of open) {
    const nudged = {
      lon: pair[0] * 0.7 + centroid.lon * 0.3,
      lat: pair[1] * 0.7 + centroid.lat * 0.3,
    }
    if (pointInPolygons([polygon], nudged.lon, nudged.lat)) return nudged
  }
  return centroid
}

export function countryPinPoint(matches: CountryFeature[]): LatLon | null {
  let best: { span: number; point: LatLon } | null = null
  for (const country of matches) {
    for (const polygon of country.polygons) {
      const point = polygonSamplePoint(polygon)
      if (!point) continue
      const span = ringSpan(polygon.outer)
      if (!best || span > best.span) best = { span, point }
    }
  }
  return best?.point ?? null
}

let countriesPromise: Promise<CountryFeature[]> | null = null

export async function fetchCountries(): Promise<CountryFeature[]> {
  if (!countriesPromise) {
    countriesPromise = Promise.all([
      fetch("/data/countries.geojson"),
      fetch("/data/countries-microstates.geojson"),
    ])
      .then(async ([baseResponse, extraResponse]) => {
        if (!baseResponse.ok || !extraResponse.ok) {
          throw new Error("Could not load Earth.")
        }
        const base = (await baseResponse.json()) as GeoJsonCollection
        const extras = (await extraResponse.json()) as GeoJsonCollection
        return parseClassroomCountries(base, extras)
      })
      .catch((error: unknown) => {
        countriesPromise = null
        throw error
      })
  }
  return countriesPromise
}

export function countryAt(
  countries: CountryFeature[],
  point: LatLon
): CountryFeature | null {
  for (const country of countries) {
    for (const ring of country.rings) {
      if (pointInRing(point.lon, point.lat, ring)) {
        return country
      }
    }
  }
  return null
}

export function regionAt(
  countries: CountryFeature[],
  point: LatLon
): { kind: "continent"; id: ContinentId } | { kind: "ocean"; id: OceanId } {
  const country = countryAt(countries, point)
  if (country?.continent) {
    return { kind: "continent", id: country.continent }
  }
  return { kind: "ocean", id: oceanFromLatLon(point.lat, point.lon) }
}
