import * as THREE from "three"
import { Line2 } from "three/addons/lines/Line2.js"
import { LineGeometry } from "three/addons/lines/LineGeometry.js"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"

import { EARTH_COAST, EARTH_ICE_COAST } from "./earth-style"
import {
  latLonToXyz,
  wrapLongitude,
  type ContinentId,
  type HemisphereId,
  type LatLon,
} from "./geo-math"
import {
  alignRingTo,
  closeRing,
  polygonIsIce,
  ringContainsPole,
  unwrapRing,
  type LandPolygon,
  type LonLat,
} from "./land"

export const CONTINENT_FILL: Record<ContinentId, string> = {
  africa: "#e0b15a",
  antarctica: "#e8eef5",
  asia: "#d9784a",
  australia: "#c9a227",
  europe: "#6aa84f",
  "north-america": "#4f8fba",
  "south-america": "#7b6bb0",
}

const EARTH_RADIUS = 1

function densifyRing(ring: Array<[number, number]>, maxStepDeg = 4): LatLon[] {
  if (ring.length === 0) return []
  const points: LatLon[] = []
  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index]!
    const next = ring[(index + 1) % ring.length]!
    const start = { lon: current[0], lat: current[1] }
    const end = { lon: next[0], lat: next[1] }
    points.push(start)
    const lonDelta = wrapLongitude(end.lon - start.lon)
    const latDelta = end.lat - start.lat
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(lonDelta), Math.abs(latDelta)) / maxStepDeg)
    )
    for (let step = 1; step < steps; step += 1) {
      const t = step / steps
      points.push({
        lat: start.lat + latDelta * t,
        lon: wrapLongitude(start.lon + lonDelta * t),
      })
    }
  }
  return points
}

export function splitRingAtAntimeridian(
  ring: Array<[number, number]>
): Array<Array<[number, number]>> {
  if (ring.length < 2) return [ring]
  const parts: Array<Array<[number, number]>> = [[ring[0]!]]
  for (let index = 1; index < ring.length; index += 1) {
    const previous = ring[index - 1]!
    const current = ring[index]!
    if (Math.abs(current[0] - previous[0]) > 180) {
      parts.push([current])
    } else {
      parts[parts.length - 1]!.push(current)
    }
  }
  return parts.filter((part) => part.length >= 2)
}

export function lineFromLatLon(
  points: LatLon[],
  color: number,
  radius = EARTH_RADIUS * 1.012
) {
  const positions = points.flatMap((point) => {
    const xyz = latLonToXyz(point.lat, point.lon, radius)
    return [xyz.x, xyz.y, xyz.z]
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  return new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color, linewidth: 2 })
  )
}

export type ThickLineOptions = {
  color: number | string
  linewidth?: number
  dashed?: boolean
  dashSize?: number
  gapSize?: number
  radius?: number
  resolution?: { width: number; height: number }
}

export function thickLineFromLatLon(
  points: LatLon[],
  options: ThickLineOptions
) {
  const radius = options.radius ?? EARTH_RADIUS * 1.014
  const positions = points.flatMap((point) => {
    const xyz = latLonToXyz(point.lat, point.lon, radius)
    return [xyz.x, xyz.y, xyz.z]
  })
  const geometry = new LineGeometry()
  geometry.setPositions(positions)
  const material = new LineMaterial({
    color: options.color,
    dashed: options.dashed ?? false,
    dashSize: options.dashSize ?? 0.12,
    gapSize: options.gapSize ?? 0.08,
    worldUnits: false,
  })
  material.linewidth = options.linewidth ?? 2
  if (options.resolution) {
    material.resolution.set(options.resolution.width, options.resolution.height)
  }
  const line = new Line2(geometry, material)
  if (options.dashed) line.computeLineDistances()
  return line
}

export function setLineMaterialResolution(
  object: THREE.Object3D,
  width: number,
  height: number
) {
  object.traverse((child) => {
    if (!(child instanceof Line2)) return
    child.material.resolution.set(width, height)
  })
}

export function countryOutline(
  ring: Array<[number, number]>,
  color: number,
  radius = EARTH_RADIUS * 1.014
) {
  const group = new THREE.Group()
  for (const part of splitRingAtAntimeridian(ring)) {
    const points = densifyRing(part)
    if (points.length < 2) continue
    group.add(lineFromLatLon(points, color, radius))
  }
  return group
}

function densifyUnwrappedRing(ring: LonLat[], maxStepDeg = 4): LonLat[] {
  const open = closeRing(ring)
  if (open.length === 0) return []
  const points: LonLat[] = []
  for (let index = 0; index < open.length; index += 1) {
    const current = open[index]!
    const next = open[(index + 1) % open.length]!
    points.push(current)
    let lonDelta = next[0] - current[0]
    while (lonDelta > 180) lonDelta -= 360
    while (lonDelta < -180) lonDelta += 360
    const latDelta = next[1] - current[1]
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(lonDelta), Math.abs(latDelta)) / maxStepDeg)
    )
    for (let step = 1; step < steps; step += 1) {
      const t = step / steps
      points.push([current[0] + lonDelta * t, current[1] + latDelta * t])
    }
  }
  return points
}

function preparedLandRings(polygon: LandPolygon) {
  const outer = densifyUnwrappedRing(unwrapRing(closeRing(polygon.outer)))
  const holes = polygon.holes
    .map((hole) =>
      densifyUnwrappedRing(alignRingTo(unwrapRing(closeRing(hole)), outer))
    )
    .filter((hole) => hole.length >= 3)
  return { outer, holes }
}

function preparedCoastRings(polygon: LandPolygon) {
  const outer = densifyUnwrappedRing(unwrapRing(closeRing(polygon.outer)))
  const holes = polygon.holes
    .map((hole) =>
      densifyUnwrappedRing(alignRingTo(unwrapRing(closeRing(hole)), outer))
    )
    .filter((hole) => hole.length >= 3)
  return { outer, holes }
}

const MAX_FILL_EDGE_RAD = (5 * Math.PI) / 180

function midpointOnSphere(a: THREE.Vector3, b: THREE.Vector3, radius: number) {
  return a.clone().add(b).normalize().multiplyScalar(radius)
}

function lonLatToVector(lon: number, lat: number, radius: number) {
  const xyz = latLonToXyz(lat, lon, radius)
  return new THREE.Vector3(xyz.x, xyz.y, xyz.z)
}

function subdivideSphereTriangle(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  depth: number,
  radius: number,
  positions: number[]
) {
  if (depth === 0) {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    return
  }
  const ab = midpointOnSphere(a, b, radius)
  const bc = midpointOnSphere(b, c, radius)
  const ca = midpointOnSphere(c, a, radius)
  subdivideSphereTriangle(a, ab, ca, depth - 1, radius, positions)
  subdivideSphereTriangle(b, bc, ab, depth - 1, radius, positions)
  subdivideSphereTriangle(c, ca, bc, depth - 1, radius, positions)
  subdivideSphereTriangle(ab, bc, ca, depth - 1, radius, positions)
}

function subdivideSphereTriangleToFit(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  radius: number,
  positions: number[],
  maxAngle = MAX_FILL_EDGE_RAD
) {
  if (
    a.angleTo(b) <= maxAngle &&
    b.angleTo(c) <= maxAngle &&
    c.angleTo(a) <= maxAngle
  ) {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    return
  }
  const ab = midpointOnSphere(a, b, radius)
  const bc = midpointOnSphere(b, c, radius)
  const ca = midpointOnSphere(c, a, radius)
  subdivideSphereTriangleToFit(a, ab, ca, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(b, bc, ab, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(c, ca, bc, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(ab, bc, ca, radius, positions, maxAngle)
}

function geometryFromLonLatTriangles(
  vertices: Array<[number, number]>,
  triangles: number[][],
  radius: number
) {
  const points = vertices.map((pair) =>
    lonLatToVector(pair[0], pair[1], radius)
  )
  const positions: number[] = []
  for (const triangle of triangles) {
    const a = points[triangle[0] ?? -1]
    const b = points[triangle[1] ?? -1]
    const c = points[triangle[2] ?? -1]
    if (!a || !b || !c) continue
    subdivideSphereTriangleToFit(a, b, c, radius, positions)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.computeVertexNormals()
  return geometry
}

function polarLandFill(
  polygon: LandPolygon,
  pole: "north" | "south",
  color: string,
  radius: number
) {
  const group = new THREE.Group()
  const coast = densifyUnwrappedRing(
    unwrapRing(closeRing(polygon.outer))
  ).filter((pair) => Math.abs(pair[1] - (pole === "south" ? -90 : 90)) > 0.05)
  if (coast.length < 3) return group

  const poleLat = pole === "south" ? -90 : 90
  const poleXyz = latLonToXyz(poleLat, 0, radius)
  const polePoint = new THREE.Vector3(poleXyz.x, poleXyz.y, poleXyz.z)
  const positions: number[] = []
  for (let index = 0; index < coast.length; index += 1) {
    const current = coast[index]!
    const next = coast[(index + 1) % coast.length]!
    const currentXyz = latLonToXyz(current[1], current[0], radius)
    const nextXyz = latLonToXyz(next[1], next[0], radius)
    subdivideSphereTriangle(
      polePoint,
      new THREE.Vector3(currentXyz.x, currentXyz.y, currentXyz.z),
      new THREE.Vector3(nextXyz.x, nextXyz.y, nextXyz.z),
      3,
      radius,
      positions
    )
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.computeVertexNormals()
  group.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
      })
    )
  )
  return group
}

export function landFill(
  polygon: LandPolygon,
  color: string,
  radius = EARTH_RADIUS * 1.003
) {
  const pole = ringContainsPole(polygon.outer)
  if (pole) return polarLandFill(polygon, pole, color, radius)

  const group = new THREE.Group()
  const { outer, holes } = preparedLandRings(polygon)
  if (outer.length < 3) return group

  const contour = outer.map((pair) => new THREE.Vector2(pair[0], pair[1]))
  const holeContours = holes.map((hole) =>
    hole.map((pair) => new THREE.Vector2(pair[0], pair[1]))
  )
  const triangles = THREE.ShapeUtils.triangulateShape(contour, holeContours)
  if (triangles.length === 0) return group

  const geometry = geometryFromLonLatTriangles(
    [...outer, ...holes.flat()],
    triangles,
    radius
  )
  group.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
      })
    )
  )
  return group
}

function coastRingWithoutPole(ring: LonLat[], pole: "north" | "south" | null) {
  if (!pole) return ring
  const poleLat = pole === "south" ? -90 : 90
  return ring.filter((pair) => Math.abs(pair[1] - poleLat) > 0.05)
}

export function landOutline(
  polygon: LandPolygon,
  radius = EARTH_RADIUS * 1.006
) {
  const ice = polygonIsIce(polygon)
  const color = ice ? EARTH_ICE_COAST : EARTH_COAST
  const group = new THREE.Group()
  const pole = ringContainsPole(polygon.outer)
  const { outer, holes } = preparedCoastRings(polygon)
  for (const ring of [coastRingWithoutPole(outer, pole), ...holes]) {
    if (ring.length < 2) continue
    const closed = [...ring, ring[0]!]
    const points = closed.map((pair) => ({ lon: pair[0], lat: pair[1] }))
    const positions = points.flatMap((point) => {
      const xyz = latLonToXyz(point.lat, point.lon, radius)
      return [xyz.x, xyz.y, xyz.z]
    })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    )
    group.add(
      new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({
          color: new THREE.Color(color).getHex(),
        })
      )
    )
  }
  return group
}

export function countryFill(
  ring: Array<[number, number]>,
  color: string,
  opacity: number,
  radius = EARTH_RADIUS * 1.008
) {
  const group = new THREE.Group()
  for (const part of splitRingAtAntimeridian(ring)) {
    const dense = densifyRing(part).map(
      (point) => [point.lon, point.lat] as [number, number]
    )
    if (dense.length < 3) continue
    const contour = dense.map((pair) => new THREE.Vector2(pair[0], pair[1]))
    const triangles = THREE.ShapeUtils.triangulateShape(contour, [])
    if (triangles.length === 0) continue
    const geometry = geometryFromLonLatTriangles(dense, triangles, radius)
    group.add(
      new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    )
  }
  return group
}

function bandContains(
  hemisphere: HemisphereId | "arctic" | "southern",
  lat: number,
  lon: number
) {
  if (hemisphere === "north") return lat >= 0
  if (hemisphere === "south") return lat <= 0
  if (hemisphere === "east") return lon >= 0
  if (hemisphere === "west") return lon <= 0
  if (hemisphere === "arctic") return lat >= 66
  return lat <= -60
}

export function latLonBandTint(
  band: HemisphereId | "arctic" | "southern",
  color: number,
  opacity: number
) {
  const positions: number[] = []
  const indices: number[] = []
  const latStep = 6
  const lonStep = 6
  const radius = EARTH_RADIUS * 1.016
  let vertex = 0

  for (let lat = -90; lat < 90; lat += latStep) {
    for (let lon = -180; lon < 180; lon += lonStep) {
      const corners: LatLon[] = [
        { lat, lon },
        { lat, lon: lon + lonStep },
        { lat: lat + latStep, lon: lon + lonStep },
        { lat: lat + latStep, lon },
      ]
      if (
        !corners.every((corner) =>
          bandContains(band, corner.lat, wrapLongitude(corner.lon))
        )
      ) {
        continue
      }
      for (const corner of corners) {
        const xyz = latLonToXyz(corner.lat, wrapLongitude(corner.lon), radius)
        positions.push(xyz.x, xyz.y, xyz.z)
      }
      indices.push(
        vertex,
        vertex + 1,
        vertex + 2,
        vertex,
        vertex + 2,
        vertex + 3
      )
      vertex += 4
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  )
}

export function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
      child.geometry.dispose()
      const material = child.material
      if (Array.isArray(material)) {
        for (const entry of material) entry.dispose()
      } else {
        material.dispose()
      }
    }
  })
}
