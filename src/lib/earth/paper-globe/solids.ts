import { xyzToLatLon } from "@/lib/earth/geo-math"

import {
  centroid,
  cross,
  distance,
  dot,
  normalize,
  rotateLongitude,
  rotateToNorthPole,
  scale,
  sub,
  vec,
  type Vec3,
} from "./vec"

export type SolidId = "icosahedron" | "dodecahedron" | "octahedron"

export type SolidFace = {
  index: number
  vertices: number[]
  center: Vec3
  normal: Vec3
}

export type SolidEdge = {
  a: number
  b: number
  faces: [number, number]
}

export type FoldTree = {
  roots: number[]
  parent: Array<number | null>
}

export type PaperSolid = {
  id: SolidId
  label: string
  faceShape: string
  vertices: Vec3[]
  faces: SolidFace[]
  edges: SolidEdge[]
  foldTree: FoldTree
  inradius: number
  circumradius: number
}

const PHI = (1 + Math.sqrt(5)) / 2
/** Keeps the prime meridian and 180° off the folds. */
export const LONGITUDE_TURN_DEG = 18
/** Keeps octahedron corners about 30° from 0° and 180°. */
export const OCTAHEDRON_LONGITUDE_TURN_DEG = 15

function orientSolid(
  vertices: Vec3[],
  pole: Vec3,
  turnDeg = LONGITUDE_TURN_DEG
): Vec3[] {
  return vertices.map((vertex) =>
    rotateLongitude(rotateToNorthPole(vertex, pole), turnDeg)
  )
}

function icosahedronVertices(): Vec3[] {
  const raw: Vec3[] = []
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      raw.push(vec(0, a, b), vec(a, b, 0), vec(b, 0, a))
    }
  }
  const unique: Vec3[] = []
  for (const point of raw) {
    if (unique.some((other) => distance(other, point) < 1e-9)) continue
    unique.push(normalize(point))
  }
  const pole = unique.reduce((best, point) => (point.y > best.y ? point : best))
  return orientSolid(unique, pole)
}

function edgeLength(vertices: Vec3[]): number {
  let best = Infinity
  for (let i = 0; i < vertices.length; i += 1) {
    for (let j = i + 1; j < vertices.length; j += 1) {
      best = Math.min(best, distance(vertices[i]!, vertices[j]!))
    }
  }
  return best
}

function neighborsOf(vertices: Vec3[], index: number, edge: number): number[] {
  const found: number[] = []
  for (let other = 0; other < vertices.length; other += 1) {
    if (other === index) continue
    if (Math.abs(distance(vertices[index]!, vertices[other]!) - edge) < 1e-5) {
      found.push(other)
    }
  }
  return found
}

function faceNormal(vertices: Vec3[]): Vec3 {
  const normal = normalize(
    cross(sub(vertices[1]!, vertices[0]!), sub(vertices[2]!, vertices[0]!))
  )
  const center = centroid(vertices)
  return dot(normal, center) < 0 ? scale(normal, -1) : normal
}

function orderFace(vertices: Vec3[], indices: number[]): number[] {
  const points = indices.map((index) => vertices[index]!)
  const center = centroid(points)
  const normal = faceNormal(points)
  const axis = normalize(sub(points[0]!, center))
  const bitangent = cross(normal, axis)
  return [...indices].sort((left, right) => {
    const a = sub(vertices[left]!, center)
    const b = sub(vertices[right]!, center)
    return (
      Math.atan2(dot(a, bitangent), dot(a, axis)) -
      Math.atan2(dot(b, bitangent), dot(b, axis))
    )
  })
}

function buildFaces(vertices: Vec3[], sides: number): SolidFace[] {
  const edge = edgeLength(vertices)
  const faces: number[][] = []
  const seen = new Set<string>()

  const walk = (path: number[]) => {
    if (path.length === sides) {
      const start = path[0]!
      const last = path[path.length - 1]!
      if (
        !neighborsOf(vertices, last, edge).includes(start) ||
        path[1]! > path[path.length - 1]!
      ) {
        return
      }
      const key = [...path].sort((a, b) => a - b).join(",")
      if (seen.has(key)) return
      seen.add(key)
      faces.push(orderFace(vertices, path))
      return
    }
    const last = path[path.length - 1]!
    for (const next of neighborsOf(vertices, last, edge)) {
      if (path.includes(next)) continue
      if (next < path[0]!) continue
      walk([...path, next])
    }
  }

  for (let start = 0; start < vertices.length; start += 1) {
    walk([start])
  }

  return faces.map((indices, index) => {
    const points = indices.map((vertex) => vertices[vertex]!)
    const center = normalize(centroid(points))
    return {
      index,
      vertices: indices,
      center,
      normal: faceNormal(points),
    }
  })
}

function buildEdges(faces: SolidFace[]): SolidEdge[] {
  const map = new Map<string, SolidEdge>()
  for (const face of faces) {
    for (let index = 0; index < face.vertices.length; index += 1) {
      const a = face.vertices[index]!
      const b = face.vertices[(index + 1) % face.vertices.length]!
      const key = a < b ? `${a}:${b}` : `${b}:${a}`
      const existing = map.get(key)
      if (existing) {
        existing.faces[1] = face.index
      } else {
        map.set(key, {
          a: Math.min(a, b),
          b: Math.max(a, b),
          faces: [face.index, -1],
        })
      }
    }
  }
  return [...map.values()]
}

function faceTouchesPole(face: SolidFace, vertices: Vec3[], north: boolean) {
  return face.vertices.some((index) =>
    north ? vertices[index]!.y > 0.9 : vertices[index]!.y < -0.9
  )
}

function icosahedronFoldTree(faces: SolidFace[], vertices: Vec3[]): FoldTree {
  const north = faces.filter((face) => faceTouchesPole(face, vertices, true))
  const south = faces.filter((face) => faceTouchesPole(face, vertices, false))
  const band = faces.filter(
    (face) => !north.includes(face) && !south.includes(face)
  )
  const bandOrder = [...band].sort((left, right) => {
    const a = xyzToLatLon(left.center.x, left.center.y, left.center.z)
    const b = xyzToLatLon(right.center.x, right.center.y, right.center.z)
    return a.lon - b.lon
  })
  const parent: Array<number | null> = faces.map(() => null)
  for (let index = 1; index < bandOrder.length; index += 1) {
    parent[bandOrder[index]!.index] = bandOrder[index - 1]!.index
  }
  for (const face of [...north, ...south]) {
    const host = bandOrder.find((bandFace) => sharesEdge(face, bandFace))
    parent[face.index] = host?.index ?? bandOrder[0]!.index
  }
  return { roots: [bandOrder[0]!.index], parent }
}

function sharesEdge(a: SolidFace, b: SolidFace): boolean {
  const shared = a.vertices.filter((vertex) => b.vertices.includes(vertex))
  return shared.length >= 2
}

function dodecahedronVertices(icosaFaces: SolidFace[]): Vec3[] {
  return icosaFaces.map((face) => face.center)
}

function polarFlowerFoldTree(faces: SolidFace[]): FoldTree {
  const north = faces.reduce((best, face) =>
    face.center.y > best.center.y ? face : best
  )
  const south = faces.reduce((best, face) =>
    face.center.y < best.center.y ? face : best
  )
  const parent: Array<number | null> = faces.map(() => null)
  for (const face of faces) {
    if (face.index === north.index || face.index === south.index) continue
    parent[face.index] = sharesEdge(face, north) ? north.index : south.index
  }
  return { roots: [north.index, south.index], parent }
}

function octahedronVertices(): Vec3[] {
  const raw = [
    vec(1, 0, 0),
    vec(-1, 0, 0),
    vec(0, 1, 0),
    vec(0, -1, 0),
    vec(0, 0, 1),
    vec(0, 0, -1),
  ]
  return orientSolid(raw, vec(1, 1, 1), OCTAHEDRON_LONGITUDE_TURN_DEG)
}

function finish(
  id: SolidId,
  label: string,
  faceShape: string,
  vertices: Vec3[],
  sides: number,
  foldTree: (faces: SolidFace[], vertices: Vec3[]) => FoldTree
): PaperSolid {
  const faces = buildFaces(vertices, sides)
  const edges = buildEdges(faces)
  const inradius = Math.abs(
    dot(faces[0]!.center, vertices[faces[0]!.vertices[0]!]!)
  )
  return {
    id,
    label,
    faceShape,
    vertices,
    faces,
    edges,
    foldTree: foldTree(faces, vertices),
    inradius,
    circumradius: 1,
  }
}

let icosahedronCache: PaperSolid | null = null
let dodecahedronCache: PaperSolid | null = null
let octahedronCache: PaperSolid | null = null

export function paperSolid(id: SolidId): PaperSolid {
  if (id === "icosahedron") {
    icosahedronCache ??= finish(
      "icosahedron",
      "Icosahedron",
      "20 triangles",
      icosahedronVertices(),
      3,
      icosahedronFoldTree
    )
    return icosahedronCache
  }
  if (id === "octahedron") {
    octahedronCache ??= finish(
      "octahedron",
      "Octahedron",
      "8 triangles",
      octahedronVertices(),
      3,
      (faces) => polarFlowerFoldTree(faces)
    )
    return octahedronCache
  }
  dodecahedronCache ??= (() => {
    const icosa = paperSolid("icosahedron")
    return finish(
      "dodecahedron",
      "Dodecahedron",
      "12 pentagons",
      dodecahedronVertices(icosa.faces),
      5,
      (faces) => polarFlowerFoldTree(faces)
    )
  })()
  return dodecahedronCache
}

export function faceLatLon(face: SolidFace): { lat: number; lon: number } {
  return xyzToLatLon(face.center.x, face.center.y, face.center.z)
}

export function sharedVertices(
  a: SolidFace,
  b: SolidFace
): [number, number] | null {
  const shared = a.vertices.filter((vertex) => b.vertices.includes(vertex))
  if (shared.length < 2) return null
  return [shared[0]!, shared[1]!]
}
