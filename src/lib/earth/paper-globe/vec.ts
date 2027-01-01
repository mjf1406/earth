export type Vec3 = { x: number; y: number; z: number }

export type Point = { x: number; y: number }

export function vec(x: number, y: number, z: number): Vec3 {
  return { x, y, z }
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

export function scale(a: Vec3, s: number): Vec3 {
  return { x: a.x * s, y: a.y * s, z: a.z * s }
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

export function length(a: Vec3): number {
  return Math.hypot(a.x, a.y, a.z)
}

export function normalize(a: Vec3): Vec3 {
  const len = length(a) || 1
  return scale(a, 1 / len)
}

export function distance(a: Vec3, b: Vec3): number {
  return length(sub(a, b))
}

export function centroid(points: Vec3[]): Vec3 {
  const sum = points.reduce((acc, point) => add(acc, point), vec(0, 0, 0))
  return scale(sum, 1 / points.length)
}

/** Rotate around the north-south axis. Positive degrees move east. */
export function rotateLongitude(point: Vec3, degrees: number): Vec3 {
  const rad = (degrees * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  return {
    x: point.x * cos + point.z * sin,
    y: point.y,
    z: -point.x * sin + point.z * cos,
  }
}

export function rotateToNorthPole(point: Vec3, pole: Vec3): Vec3 {
  const axis = normalize(pole)
  const north = vec(0, 1, 0)
  const pivot = cross(axis, north)
  const pivotLen = length(pivot)
  if (pivotLen < 1e-9) {
    return axis.y > 0 ? point : { x: point.x, y: -point.y, z: -point.z }
  }
  const unit = scale(pivot, 1 / pivotLen)
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(axis, north))))
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const term1 = scale(point, cos)
  const term2 = scale(cross(unit, point), sin)
  const term3 = scale(unit, dot(unit, point) * (1 - cos))
  return add(add(term1, term2), term3)
}

export function pointDistance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function polygonArea(points: Point[]): number {
  let area = 0
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index]!
    const next = points[(index + 1) % points.length]!
    area += current.x * next.y - next.x * current.y
  }
  return area / 2
}

export function polygonCentroid(points: Point[]): Point {
  let x = 0
  let y = 0
  for (const point of points) {
    x += point.x
    y += point.y
  }
  return { x: x / points.length, y: y / points.length }
}

export function boundsOf(points: Point[]): {
  minX: number
  minY: number
  maxX: number
  maxY: number
} {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const point of points) {
    minX = Math.min(minX, point.x)
    minY = Math.min(minY, point.y)
    maxX = Math.max(maxX, point.x)
    maxY = Math.max(maxY, point.y)
  }
  return { minX, minY, maxX, maxY }
}
