import {
  continentFromNaturalEarth,
  oceanFromLatLon,
  pointInRing,
  type ContinentId,
  type LatLon,
  type OceanId,
} from "./geo-math"

export type CountryFeature = {
  name: string
  continent: ContinentId | null
  rings: Array<Array<[number, number]>>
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

type GeoJsonCollection = {
  features: GeoJsonFeature[]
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
  const countries: CountryFeature[] = []
  for (const feature of collection.features) {
    if (!feature.geometry) continue
    const continentName = feature.properties.CONTINENT ?? ""
    countries.push({
      name: feature.properties.NAME ?? feature.properties.ADMIN ?? "Unknown",
      continent: continentFromNaturalEarth(continentName),
      rings: ringsFromGeometry(feature.geometry),
    })
  }
  return countries
}

export async function fetchCountries(): Promise<CountryFeature[]> {
  const response = await fetch("/data/countries.geojson")
  if (!response.ok) {
    throw new Error("Could not load the world map.")
  }
  const json = (await response.json()) as GeoJsonCollection
  return parseCountries(json)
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
