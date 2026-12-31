import {
  continentFromNaturalEarth,
  pointInRing,
  type ContinentId,
  type LatLon,
  type OceanId,
} from "./geo-math"
import { polygonsFromGeometry, type LandPolygon, type LonLat } from "./land"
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

type GeoJsonCollection = {
  features: GeoJsonFeature[]
}

/** Natural Earth 110m Morocco / W. Sahara share this colonial parallel. */
const WESTERN_SAHARA_BORDER_LAT = 27.656426
const RING_EPS = 1e-9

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
  return countries
}

let countriesPromise: Promise<CountryFeature[]> | null = null

export async function fetchCountries(): Promise<CountryFeature[]> {
  if (!countriesPromise) {
    countriesPromise = fetch("/data/countries.geojson")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load Earth.")
        }
        const json = (await response.json()) as GeoJsonCollection
        return parseCountries(json)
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
