import { wrapLongitude } from "../geo-math"
import type { LandPolygon, LonLat } from "../land"

export type Vec3 = [number, number, number]
export type Mat3 = [Vec3, Vec3, Vec3]

const DEG = Math.PI / 180

export function lonLatToVec(lon: number, lat: number): Vec3 {
  const phi = lat * DEG
  const lambda = lon * DEG
  const cosPhi = Math.cos(phi)
  return [cosPhi * Math.cos(lambda), cosPhi * Math.sin(lambda), Math.sin(phi)]
}

export function vecToLonLat(vector: Vec3): LonLat {
  const radius = Math.hypot(vector[0], vector[1], vector[2]) || 1
  const lat =
    (Math.asin(Math.max(-1, Math.min(1, vector[2] / radius))) * 180) / Math.PI
  const lon = (Math.atan2(vector[1], vector[0]) * 180) / Math.PI
  return [wrapLongitude(lon), lat]
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function normalize(vector: Vec3): Vec3 {
  const length = Math.hypot(vector[0], vector[1], vector[2]) || 1
  return [vector[0] / length, vector[1] / length, vector[2] / length]
}

function basis(first: Vec3, second: Vec3): Mat3 {
  const x = normalize(first)
  const z = normalize(cross(first, second))
  const y = cross(z, x)
  return [x, y, z]
}

function transpose(matrix: Mat3): Mat3 {
  return [
    [matrix[0][0], matrix[1][0], matrix[2][0]],
    [matrix[0][1], matrix[1][1], matrix[2][1]],
    [matrix[0][2], matrix[1][2], matrix[2][2]],
  ]
}

function multiply(left: Mat3, right: Mat3): Mat3 {
  const rows: Vec3[] = []
  for (let row = 0; row < 3; row += 1) {
    const next: number[] = []
    for (let col = 0; col < 3; col += 1) {
      next.push(
        left[row]![0] * right[0]![col]! +
          left[row]![1] * right[1]![col]! +
          left[row]![2] * right[2]![col]!
      )
    }
    rows.push(next as Vec3)
  }
  return rows as Mat3
}

function columnsToRows(columns: Mat3): Mat3 {
  return transpose(columns)
}

export function applyMatrix(matrix: Mat3, vector: Vec3): Vec3 {
  return [
    matrix[0][0] * vector[0] +
      matrix[0][1] * vector[1] +
      matrix[0][2] * vector[2],
    matrix[1][0] * vector[0] +
      matrix[1][1] * vector[1] +
      matrix[1][2] * vector[2],
    matrix[2][0] * vector[0] +
      matrix[2][1] * vector[1] +
      matrix[2][2] * vector[2],
  ]
}

export function angularDistanceDeg(left: LonLat, right: LonLat): number {
  const cosine = Math.max(
    -1,
    Math.min(
      1,
      dot(lonLatToVec(left[0], left[1]), lonLatToVec(right[0], right[1]))
    )
  )
  return (Math.acos(cosine) * 180) / Math.PI
}

export function solveRotation(from: LonLat[], to: LonLat[]): Mat3 {
  if (from.length < 2 || to.length < 2) {
    throw new Error("Need at least two point pairs to solve a rotation.")
  }
  const source = columnsToRows(
    basis(
      lonLatToVec(from[0]![0], from[0]![1]),
      lonLatToVec(from[1]![0], from[1]![1])
    )
  )
  const target = columnsToRows(
    basis(lonLatToVec(to[0]![0], to[0]![1]), lonLatToVec(to[1]![0], to[1]![1]))
  )
  return multiply(target, transpose(source))
}

export function rotateLonLat(point: LonLat, matrix: Mat3): LonLat {
  return vecToLonLat(applyMatrix(matrix, lonLatToVec(point[0], point[1])))
}

function unwrapRing(ring: LonLat[]): LonLat[] {
  if (ring.length === 0) return []
  const next: LonLat[] = [[ring[0]![0], ring[0]![1]]]
  for (let index = 1; index < ring.length; index += 1) {
    let lon = ring[index]![0]
    const previous = next[index - 1]![0]
    while (lon - previous > 180) lon -= 360
    while (lon - previous < -180) lon += 360
    next.push([lon, ring[index]![1]])
  }
  return next
}

export function rotatePolygons(
  polygons: LandPolygon[],
  matrix: Mat3
): LandPolygon[] {
  return polygons.map((polygon) => ({
    outer: unwrapRing(
      polygon.outer.map((point) => rotateLonLat(point, matrix))
    ),
    holes: polygon.holes.map((hole) =>
      unwrapRing(hole.map((point) => rotateLonLat(point, matrix)))
    ),
  }))
}

export function identityMatrix(): Mat3 {
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
}

export function multiplyMatrices(left: Mat3, right: Mat3): Mat3 {
  return multiply(left, right)
}

/** Smallest rotation that carries one lon/lat onto another. */
export function rotationTaking(from: LonLat, to: LonLat): Mat3 {
  const a = lonLatToVec(from[0], from[1])
  const b = lonLatToVec(to[0], to[1])
  const axis = cross(a, b)
  const axisLength = Math.hypot(axis[0], axis[1], axis[2])
  if (axisLength < 1e-10) return identityMatrix()
  const k = normalize(axis)
  const cosine = Math.max(-1, Math.min(1, dot(a, b)))
  const sine = axisLength
  const t = 1 - cosine
  const [x, y, z] = k
  return [
    [t * x * x + cosine, t * x * y - sine * z, t * x * z + sine * y],
    [t * x * y + sine * z, t * y * y + cosine, t * y * z - sine * x],
    [t * x * z - sine * y, t * y * z + sine * x, t * z * z + cosine],
  ]
}
