import { geoArea, geoGnomonic, geoPath, type GeoProjection } from "d3-geo"

import { landFeatureCollection, type LandPolygon } from "@/lib/earth/land"

import { faceLatLon, type PaperSolid, type SolidFace } from "./solids"
import type { Point } from "./vec"

export type FaceProjection = {
  faceIndex: number
  projection: GeoProjection
  path: ReturnType<typeof geoPath>
}

export type FaceDrawing = {
  faceIndex: number
  land: string[]
  lakes: string[]
  ice: boolean[]
}

const CLIP_ANGLE = 60

export function faceProjection(
  solid: PaperSolid,
  face: SolidFace
): FaceProjection {
  const center = faceLatLon(face)
  const projection = geoGnomonic()
    .rotate([-center.lon, -center.lat])
    .scale(solid.inradius)
    .translate([0, 0])
    .clipAngle(CLIP_ANGLE)
    .precision(0.2)
  return { faceIndex: face.index, projection, path: geoPath(projection) }
}

function reversed(
  feature: ReturnType<typeof landFeatureCollection>["features"][number]
) {
  if (geoArea(feature) <= 2 * Math.PI) return feature
  return {
    ...feature,
    geometry: {
      ...feature.geometry,
      coordinates: feature.geometry.coordinates.map((ring) =>
        [...ring].reverse()
      ),
    },
  }
}

function pathsFor(
  polygons: LandPolygon[],
  path: ReturnType<typeof geoPath>,
  polarRings: boolean
): { paths: string[]; ice: boolean[] } {
  const features = landFeatureCollection(polygons, { polarRings }).features
  const paths: string[] = []
  const ice: boolean[] = []
  for (const feature of features) {
    const drawn = reversed(feature)
    const d = path(drawn)
    if (!d) continue
    paths.push(d)
    ice.push(Boolean(drawn.properties.ice))
  }
  return { paths, ice }
}

export function drawFace(
  solid: PaperSolid,
  face: SolidFace,
  land: LandPolygon[],
  lakes: LandPolygon[]
): FaceDrawing {
  const { path } = faceProjection(solid, face)
  const landDraw = pathsFor(land, path, false)
  const lakeDraw = pathsFor(lakes, path, false)
  return {
    faceIndex: face.index,
    land: landDraw.paths,
    lakes: lakeDraw.paths,
    ice: landDraw.ice,
  }
}

/** Map a gnomonic point onto the unfolded face. */
export function faceTransform(
  solid: PaperSolid,
  face: SolidFace,
  placed: Point[]
): (point: Point) => Point {
  const { projection } = faceProjection(solid, face)
  const source = face.vertices.map((index) => {
    const vertex = solid.vertices[index]!
    const latLon = faceLatLon({ ...face, center: vertex })
    const projected = projection([latLon.lon, latLon.lat])
    return { x: projected?.[0] ?? 0, y: projected?.[1] ?? 0 }
  })
  return similarity(source, placed)
}

function similarity(from: Point[], to: Point[]): (point: Point) => Point {
  const build = (reflect: boolean) => {
    const source = from.map((point) =>
      reflect ? { x: point.x, y: -point.y } : point
    )
    const fromA = source[0]!
    const fromB = source[1]!
    const toA = to[0]!
    const toB = to[1]!
    const scale =
      Math.hypot(toB.x - toA.x, toB.y - toA.y) /
      (Math.hypot(fromB.x - fromA.x, fromB.y - fromA.y) || 1)
    const angle =
      Math.atan2(toB.y - toA.y, toB.x - toA.x) -
      Math.atan2(fromB.y - fromA.y, fromB.x - fromA.x)
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const mapPoint = (point: Point) => {
      const local = reflect ? { x: point.x, y: -point.y } : point
      const dx = local.x - fromA.x
      const dy = local.y - fromA.y
      return {
        x: toA.x + (dx * cos - dy * sin) * scale,
        y: toA.y + (dx * sin + dy * cos) * scale,
      }
    }
    const error = source.reduce((sum, _point, index) => {
      const mapped = mapPoint(from[index]!)
      const target = to[index]!
      return sum + Math.hypot(mapped.x - target.x, mapped.y - target.y)
    }, 0)
    return { mapPoint, error }
  }
  const plain = build(false)
  const mirrored = build(true)
  return plain.error <= mirrored.error ? plain.mapPoint : mirrored.mapPoint
}

export function transformPath(
  d: string,
  mapPoint: (point: Point) => Point
): string {
  return d.replace(
    /([ML])(-?\d*\.?\d+(?:e[-+]?\d+)?),(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi,
    (_all, command: string, x: string, y: string) => {
      const mapped = mapPoint({ x: Number(x), y: Number(y) })
      return `${command}${mapped.x.toFixed(2)},${mapped.y.toFixed(2)}`
    }
  )
}

export function projectOnFace(
  solid: PaperSolid,
  face: SolidFace,
  placed: Point[],
  lon: number,
  lat: number
): Point | null {
  const { projection } = faceProjection(solid, face)
  const projected = projection([lon, lat])
  if (!projected) return null
  return faceTransform(
    solid,
    face,
    placed
  )({
    x: projected[0],
    y: projected[1],
  })
}
