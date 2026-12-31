import {
  geoArea,
  geoAzimuthalEqualArea,
  geoPath,
  type GeoProjection,
} from "d3-geo"

import type { CountryFeature } from "./countries"
import {
  CONTINENT_CENTERS,
  CONTINENT_IDS,
  pointInRing,
  type ContinentId,
} from "./geo-math"
import type { LandPolygon, LonLat } from "./land"

export type ContinentReferenceLineId = "equator" | "prime-meridian"

export type ContinentShapeLine = {
  id: ContinentReferenceLineId
  path: string
}

export type ContinentShape = {
  id: ContinentId
  path: string
  area: number
  lines: ContinentShapeLine[]
}

export type ContinentShapeLayoutItem = ContinentShape & {
  x: number
  y: number
  width: number
  height: number
  drawnArea: number
}

export type ContinentShapeLayout = {
  viewBox: string
  shapes: ContinentShapeLayoutItem[]
}

const SHAPE_SIZE = 240
const SHAPE_PAD = 16
const GALLERY_CELL = 160
const GALLERY_GAP = 12
const HEMISPHERE_AREA = Math.PI * 2
const LINE_SAMPLE_DEG = 0.5
const LINE_JUMP = 48

function ringLonLat(ring: LonLat[]): LonLat[] {
  return ring.map((pair) => [pair[0], pair[1]])
}

function reversePolygon(polygon: LandPolygon): LandPolygon {
  return {
    outer: [...polygon.outer].reverse(),
    holes: polygon.holes.map((hole) => [...hole].reverse()),
  }
}

function polygonFeature(polygon: LandPolygon) {
  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "Polygon" as const,
      coordinates: [
        ringLonLat(polygon.outer),
        ...polygon.holes.map(ringLonLat),
      ],
    },
  }
}

function isHawaii(polygon: LandPolygon): boolean {
  let lonSum = 0
  let latSum = 0
  for (const point of polygon.outer) {
    lonSum += point[0]
    latSum += point[1]
  }
  const count = polygon.outer.length || 1
  const lon = lonSum / count
  const lat = latSum / count
  return lon < -150 && lon > -162 && lat > 18 && lat < 23
}

export function continentShapePolygons(
  countries: CountryFeature[],
  continent: ContinentId
): LandPolygon[] {
  const polygons: LandPolygon[] = []
  for (const country of countries) {
    if (country.continent !== continent) continue
    if (continent === "australia" && country.name !== "Australia") continue
    if (continent === "antarctica" && country.name !== "Antarctica") continue
    for (const polygon of country.polygons) {
      if (continent === "north-america" && isHawaii(polygon)) continue
      polygons.push(polygon)
    }
  }
  return polygons
}

function pointInLandPolygon(
  lon: number,
  lat: number,
  polygon: LandPolygon
): boolean {
  if (!pointInRing(lon, lat, polygon.outer)) return false
  return !polygon.holes.some((hole) => pointInRing(lon, lat, hole))
}

function polygonsContain(
  polygons: LandPolygon[],
  lon: number,
  lat: number
): boolean {
  return polygons.some((polygon) => pointInLandPolygon(lon, lat, polygon))
}

function polygonsCrossParallel(polygons: LandPolygon[], lat: number): boolean {
  for (let lon = -180; lon < 180; lon += LINE_SAMPLE_DEG) {
    if (polygonsContain(polygons, lon, lat)) return true
  }
  return false
}

function polygonsCrossMeridian(polygons: LandPolygon[], lon: number): boolean {
  for (let lat = -90; lat <= 90; lat += LINE_SAMPLE_DEG) {
    if (polygonsContain(polygons, lon, lat)) return true
  }
  return false
}

export function continentReferenceLines(
  countries: CountryFeature[],
  continent: ContinentId
): ContinentReferenceLineId[] {
  const polygons = continentShapePolygons(countries, continent)
  const lines: ContinentReferenceLineId[] = []
  if (polygonsCrossParallel(polygons, 0)) lines.push("equator")
  if (polygonsCrossMeridian(polygons, 0)) lines.push("prime-meridian")
  return lines
}

function azimuthalProjectionFor(
  continent: ContinentId,
  polygons: LandPolygon[],
  size: number,
  pad: number,
  scale: number | null
): GeoProjection {
  const center = CONTINENT_CENTERS[continent]
  const projection = geoAzimuthalEqualArea()
    .rotate([-center.lon, -center.lat])
    .clipAngle(180 - 1e-3)
    .precision(0.4)
  if (scale == null) {
    projection.fitExtent(
      [
        [pad, pad],
        [size - pad, size - pad],
      ],
      {
        type: "MultiPolygon",
        coordinates: polygons.map((polygon) => [
          ringLonLat(polygon.outer),
          ...polygon.holes.map(ringLonLat),
        ]),
      }
    )
    return projection
  }
  projection.scale(scale).translate([size / 2, size / 2])
  return projection
}

function sphericalArea(polygon: LandPolygon): number {
  const area = geoArea({
    type: "Polygon",
    coordinates: [ringLonLat(polygon.outer), ...polygon.holes.map(ringLonLat)],
  })
  return area > HEMISPHERE_AREA ? 4 * Math.PI - area : area
}

function orientedFeature(projection: GeoProjection, polygon: LandPolygon) {
  const path = geoPath(projection)
  const sphereArea = path.area({ type: "Sphere" })
  let feature = polygonFeature(polygon)
  if (path.area(feature) > sphereArea / 2) {
    feature = polygonFeature(reversePolygon(polygon))
  }
  return feature
}

function pathForPolygons(
  projection: GeoProjection,
  polygons: LandPolygon[]
): { path: string; area: number; drawnArea: number } {
  const path = geoPath(projection)
  const parts: string[] = []
  let area = 0
  let drawnArea = 0
  for (const polygon of polygons) {
    const feature = orientedFeature(projection, polygon)
    const drawn = path(feature)
    if (!drawn) continue
    parts.push(drawn)
    area += sphericalArea(polygon)
    drawnArea += Math.abs(path.area(feature))
  }
  return { path: parts.join(" "), area, drawnArea }
}

function projectedSpan(
  projection: GeoProjection,
  polygons: LandPolygon[]
): number {
  const path = geoPath(projection)
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const polygon of polygons) {
    const feature = orientedFeature(projection, polygon)
    const bounds = path.bounds(feature)
    minX = Math.min(minX, bounds[0][0])
    minY = Math.min(minY, bounds[0][1])
    maxX = Math.max(maxX, bounds[1][0])
    maxY = Math.max(maxY, bounds[1][1])
  }
  return Math.max(maxX - minX, maxY - minY, 1)
}

function linePoints(id: ContinentReferenceLineId): Array<[number, number]> {
  const points: Array<[number, number]> = []
  if (id === "equator") {
    for (let lon = -180; lon <= 180; lon += 1) {
      points.push([lon, 0])
    }
    return points
  }
  for (let lat = -90; lat <= 90; lat += 1) {
    points.push([0, lat])
  }
  return points
}

function projectedLinePath(
  projection: GeoProjection,
  id: ContinentReferenceLineId
): string {
  const parts: string[] = []
  let drawing = false
  let prev: [number, number] | null = null
  for (const point of linePoints(id)) {
    const projected = projection(point)
    if (!projected) {
      drawing = false
      prev = null
      continue
    }
    if (
      prev &&
      Math.hypot(projected[0] - prev[0], projected[1] - prev[1]) > LINE_JUMP
    ) {
      drawing = false
    }
    if (!drawing) {
      parts.push(`M${projected[0]},${projected[1]}`)
      drawing = true
    } else {
      parts.push(`L${projected[0]},${projected[1]}`)
    }
    prev = [projected[0], projected[1]]
  }
  return parts.join(" ")
}

function linesForProjection(
  countries: CountryFeature[],
  continent: ContinentId,
  projection: GeoProjection
): ContinentShapeLine[] {
  return continentReferenceLines(countries, continent)
    .map((id) => ({
      id,
      path: projectedLinePath(projection, id),
    }))
    .filter((line) => line.path.length > 0)
}

export function continentShape(
  countries: CountryFeature[],
  continent: ContinentId,
  size = SHAPE_SIZE
): ContinentShape | null {
  const polygons = continentShapePolygons(countries, continent)
  if (polygons.length === 0) return null
  const projection = azimuthalProjectionFor(
    continent,
    polygons,
    size,
    SHAPE_PAD,
    null
  )
  const drawn = pathForPolygons(projection, polygons)
  if (!drawn.path) return null
  return {
    id: continent,
    path: drawn.path,
    area: drawn.area,
    lines: linesForProjection(countries, continent, projection),
  }
}

export function continentShapes(
  countries: CountryFeature[],
  continents: ContinentId[] = CONTINENT_IDS
): ContinentShape[] {
  return continents
    .map((continent) => continentShape(countries, continent))
    .filter((shape): shape is ContinentShape => shape != null)
}

export function sharedScaleContinentShapes(
  countries: CountryFeature[],
  continents: ContinentId[] = CONTINENT_IDS
): ContinentShapeLayout {
  const entries = continents
    .map((continent) => ({
      continent,
      polygons: continentShapePolygons(countries, continent),
    }))
    .filter((entry) => entry.polygons.length > 0)
    .sort(
      (left, right) =>
        continentShapeArea(countries, right.continent) -
        continentShapeArea(countries, left.continent)
    )

  let maxSpan = 1
  for (const entry of entries) {
    const unit = azimuthalProjectionFor(
      entry.continent,
      entry.polygons,
      GALLERY_CELL,
      0,
      1
    )
    maxSpan = Math.max(maxSpan, projectedSpan(unit, entry.polygons))
  }
  const scale = (GALLERY_CELL - SHAPE_PAD * 2) / maxSpan

  const columns = Math.min(4, Math.max(1, entries.length))
  const rows = Math.ceil(entries.length / columns)
  const width = columns * GALLERY_CELL + (columns - 1) * GALLERY_GAP
  const height = rows * GALLERY_CELL + (rows - 1) * GALLERY_GAP

  const shapes = entries.map((entry, index) => {
    const projection = azimuthalProjectionFor(
      entry.continent,
      entry.polygons,
      GALLERY_CELL,
      0,
      scale
    )
    const drawn = pathForPolygons(projection, entry.polygons)
    const column = index % columns
    const row = Math.floor(index / columns)
    return {
      id: entry.continent,
      path: drawn.path,
      area: drawn.area,
      drawnArea: drawn.drawnArea,
      lines: [],
      x: column * (GALLERY_CELL + GALLERY_GAP),
      y: row * (GALLERY_CELL + GALLERY_GAP),
      width: GALLERY_CELL,
      height: GALLERY_CELL,
    }
  })

  return {
    viewBox: `0 0 ${width} ${height}`,
    shapes,
  }
}

export function continentShapeArea(
  countries: CountryFeature[],
  continent: ContinentId
): number {
  const polygons = continentShapePolygons(countries, continent)
  if (polygons.length === 0) return 0
  return polygons.reduce((sum, polygon) => sum + sphericalArea(polygon), 0)
}
