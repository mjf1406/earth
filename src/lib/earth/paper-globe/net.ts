import {
  paperSolid,
  sharedVertices,
  type PaperSolid,
  type SolidFace,
  type SolidId,
} from "./solids"
import {
  boundsOf,
  cross,
  dot,
  normalize,
  pointDistance,
  polygonArea,
  polygonCentroid,
  sub,
  type Point,
  type Vec3,
} from "./vec"
import { printableArea, type PageSize } from "./page-size"

export type PlacedFace = {
  faceIndex: number
  points: Point[]
}

export type GlueTab = {
  faceIndex: number
  edge: [number, number]
  points: Point[]
}

export type PaperNet = {
  solid: PaperSolid
  faces: PlacedFace[]
  tabs: GlueTab[]
  folds: Array<[number, number]>
}

export type FittedNet = PaperNet & {
  scale: number
  offset: Point
  finishedMm: number
  page: PageSize
}

const TAB_HEIGHT = 0.1
const TAB_INSET = 0.06
const FLOWER_GAP = 0.18

function facePoints(solid: PaperSolid, face: SolidFace): Vec3[] {
  return face.vertices.map((index) => solid.vertices[index]!)
}

function localFace(solid: PaperSolid, face: SolidFace): Point[] {
  const points = facePoints(solid, face)
  const origin = points[0]!
  const xAxis = normalize(sub(points[1]!, origin))
  const yAxis = cross(face.normal, xAxis)
  const local = points.map((point) => {
    const delta = sub(point, origin)
    return { x: dot(delta, xAxis), y: dot(delta, yAxis) }
  })
  if (polygonArea(local) >= 0) return local
  return local.map((point) => ({ x: point.x, y: -point.y }))
}

function mapEdge(
  fromA: Point,
  fromB: Point,
  toA: Point,
  toB: Point,
  point: Point
): Point {
  const from = { x: fromB.x - fromA.x, y: fromB.y - fromA.y }
  const to = { x: toB.x - toA.x, y: toB.y - toA.y }
  const fromLen = Math.hypot(from.x, from.y) || 1
  const toLen = Math.hypot(to.x, to.y) || 1
  const scale = toLen / fromLen
  const angle = Math.atan2(to.y, to.x) - Math.atan2(from.y, from.x)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const dx = point.x - fromA.x
  const dy = point.y - fromA.y
  return {
    x: toA.x + (dx * cos - dy * sin) * scale,
    y: toA.y + (dx * sin + dy * cos) * scale,
  }
}

function vertexPoint(face: SolidFace, placed: Point[], vertex: number): Point {
  const index = face.vertices.indexOf(vertex)
  return placed[index]!
}

function unfoldTree(solid: PaperSolid, root: number): PlacedFace[] {
  const placed = new Map<number, Point[]>()
  const locals = solid.faces.map((face) => localFace(solid, face))
  placed.set(root, locals[root]!)
  const queue = [root]
  while (queue.length > 0) {
    const parentIndex = queue.shift()!
    const parentFace = solid.faces[parentIndex]!
    const parentPoints = placed.get(parentIndex)!
    for (const face of solid.faces) {
      if (solid.foldTree.parent[face.index] !== parentIndex) continue
      const shared = sharedVertices(parentFace, face)
      if (!shared) continue
      const [a, b] = shared
      const childLocal = locals[face.index]!
      const mapped = childLocal.map((point, index) => {
        const vertex = face.vertices[index]!
        if (vertex === a) return vertexPoint(parentFace, parentPoints, a)
        if (vertex === b) return vertexPoint(parentFace, parentPoints, b)
        return mapEdge(
          vertexPoint(face, childLocal, a),
          vertexPoint(face, childLocal, b),
          vertexPoint(parentFace, parentPoints, a),
          vertexPoint(parentFace, parentPoints, b),
          point
        )
      })
      placed.set(face.index, mapped)
      queue.push(face.index)
    }
  }
  return solid.faces
    .filter((face) => placed.has(face.index))
    .map((face) => ({ faceIndex: face.index, points: placed.get(face.index)! }))
}

function translateFaces(
  faces: PlacedFace[],
  dx: number,
  dy: number
): PlacedFace[] {
  return faces.map((face) => ({
    faceIndex: face.faceIndex,
    points: face.points.map((point) => ({ x: point.x + dx, y: point.y + dy })),
  }))
}

function rotateFaces(faces: PlacedFace[], angle: number): PlacedFace[] {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return faces.map((face) => ({
    faceIndex: face.faceIndex,
    points: face.points.map((point) => ({
      x: point.x * cos - point.y * sin,
      y: point.x * sin + point.y * cos,
    })),
  }))
}

/** Turn the net so it is as short as possible, then wider than tall. */
function alignFaces(faces: PlacedFace[]): PlacedFace[] {
  let best = faces
  let bestHeight = Infinity
  for (let step = 0; step < 180; step += 1) {
    const rotated = rotateFaces(faces, (step * Math.PI) / 180)
    const bounds = boundsOf(rotated.flatMap((face) => face.points))
    const height = bounds.maxY - bounds.minY
    if (height < bestHeight - 1e-6) {
      bestHeight = height
      best = rotated
    }
  }
  const bounds = boundsOf(best.flatMap((face) => face.points))
  if (bounds.maxX - bounds.minX >= bounds.maxY - bounds.minY) return best
  return rotateFaces(best, Math.PI / 2)
}

function foldEdges(solid: PaperSolid): Array<[number, number]> {
  const folds: Array<[number, number]> = []
  for (const face of solid.faces) {
    const parent = solid.foldTree.parent[face.index]
    if (parent == null) continue
    const shared = sharedVertices(solid.faces[parent]!, face)
    if (shared) folds.push(shared)
  }
  return folds
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`
}

function strictlyInside(point: Point, polygon: Point[]): boolean {
  const center = polygonCentroid(polygon)
  for (let index = 0; index < polygon.length; index += 1) {
    const a = polygon[index]!
    const b = polygon[(index + 1) % polygon.length]!
    const crossPoint =
      (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)
    const crossCenter =
      (b.x - a.x) * (center.y - a.y) - (b.y - a.y) * (center.x - a.x)
    if (crossPoint * crossCenter <= 1e-8) return false
  }
  return true
}

function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
  const orient = (p: Point, q: Point, r: Point) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)
  const abC = orient(a, b, c)
  const abD = orient(a, b, d)
  const cdA = orient(c, d, a)
  const cdB = orient(c, d, b)
  return abC * abD < -1e-9 && cdA * cdB < -1e-9
}

export function polygonsOverlap(a: Point[], b: Point[]): boolean {
  if (strictlyInside(polygonCentroid(a), b)) return true
  if (strictlyInside(polygonCentroid(b), a)) return true
  for (const point of a) {
    if (strictlyInside(point, b)) return true
  }
  for (const point of b) {
    if (strictlyInside(point, a)) return true
  }
  for (let i = 0; i < a.length; i += 1) {
    const a0 = a[i]!
    const a1 = a[(i + 1) % a.length]!
    for (let j = 0; j < b.length; j += 1) {
      if (segmentsCross(a0, a1, b[j]!, b[(j + 1) % b.length]!)) return true
    }
  }
  return false
}

function tabPolygon(
  face: Point[],
  a: Point,
  b: Point,
  height: number
): Point[] {
  const center = polygonCentroid(face)
  const edge = { x: b.x - a.x, y: b.y - a.y }
  const length = Math.hypot(edge.x, edge.y) || 1
  const dir = { x: edge.x / length, y: edge.y / length }
  let normal = { x: -dir.y, y: dir.x }
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
  const toCenter = { x: center.x - mid.x, y: center.y - mid.y }
  if (normal.x * toCenter.x + normal.y * toCenter.y > 0) {
    normal = { x: -normal.x, y: -normal.y }
  }
  const inset = Math.min(TAB_INSET, length * 0.2)
  const start = { x: a.x + dir.x * inset, y: a.y + dir.y * inset }
  const end = { x: b.x - dir.x * inset, y: b.y - dir.y * inset }
  const outerStart = {
    x: start.x + normal.x * height + dir.x * inset * 0.4,
    y: start.y + normal.y * height + dir.y * inset * 0.4,
  }
  const outerEnd = {
    x: end.x + normal.x * height - dir.x * inset * 0.4,
    y: end.y + normal.y * height - dir.y * inset * 0.4,
  }
  return [start, end, outerEnd, outerStart]
}

function placeTabs(solid: PaperSolid, faces: PlacedFace[]): GlueTab[] {
  const byFace = new Map(faces.map((face) => [face.faceIndex, face]))
  const folded = new Set(foldEdges(solid).map(([a, b]) => edgeKey(a, b)))
  const tabs: GlueTab[] = []
  for (const edge of solid.edges) {
    if (folded.has(edgeKey(edge.a, edge.b))) continue
    const candidates = edge.faces.filter((faceIndex) => byFace.has(faceIndex))
    let chosen: GlueTab | null = null
    for (const height of [TAB_HEIGHT, 0.07, 0.045]) {
      for (const faceIndex of candidates) {
        const face = byFace.get(faceIndex)!
        const solidFace = solid.faces[faceIndex]!
        const a = vertexPoint(solidFace, face.points, edge.a)
        const b = vertexPoint(solidFace, face.points, edge.b)
        const points = tabPolygon(face.points, a, b, height)
        const hitsFace = faces.some(
          (other) =>
            other.faceIndex !== faceIndex &&
            polygonsOverlap(points, other.points)
        )
        const hitsTab = tabs.some((tab) => polygonsOverlap(points, tab.points))
        if (!hitsFace && !hitsTab) {
          chosen = { faceIndex, edge: [edge.a, edge.b], points }
          break
        }
      }
      if (chosen) break
    }
    if (!chosen) {
      throw new Error("Could not place a glue tab without overlapping the net.")
    }
    tabs.push(chosen)
  }
  return tabs
}

function piecesOverlap(left: PlacedFace[], right: PlacedFace[]): boolean {
  for (const a of left) {
    for (const b of right) {
      if (polygonsOverlap(a.points, b.points)) return true
    }
  }
  return false
}

function nestBeside(left: PlacedFace[], right: PlacedFace[]): PlacedFace[] {
  const leftBounds = boundsOf(left.flatMap((face) => face.points))
  const rightBounds = boundsOf(right.flatMap((face) => face.points))
  const startDx = leftBounds.maxX + FLOWER_GAP - rightBounds.minX
  const midDy =
    (leftBounds.minY + leftBounds.maxY) / 2 -
    (rightBounds.minY + rightBounds.maxY) / 2
  let best = translateFaces(right, startDx, midDy)
  let bestArea = Infinity
  const spanY = Math.max(
    leftBounds.maxY - leftBounds.minY,
    rightBounds.maxY - rightBounds.minY
  )
  for (let step = 0; step <= 24; step += 1) {
    const dy = midDy + ((step - 12) / 12) * spanY
    let dx = startDx
    let placed = translateFaces(right, dx, dy)
    for (let slide = 0; slide < 80; slide += 1) {
      const next = translateFaces(right, dx - 0.04, dy)
      if (piecesOverlap(left, next)) break
      dx -= 0.04
      placed = next
    }
    if (piecesOverlap(left, placed)) continue
    const bounds = boundsOf([...left, ...placed].flatMap((face) => face.points))
    const area = (bounds.maxX - bounds.minX) * (bounds.maxY - bounds.minY)
    if (area < bestArea) {
      bestArea = area
      best = placed
    }
  }
  return [...left, ...best]
}

export function buildNet(id: SolidId): PaperNet {
  const solid = paperSolid(id)
  const pieces = solid.foldTree.roots.map((root) => unfoldTree(solid, root))
  let faces = alignFaces(pieces[0] ?? [])
  for (let index = 1; index < pieces.length; index += 1) {
    const rightPiece = alignFaces(pieces[index]!)
    if (id === "octahedron") {
      faces = nestBeside(faces, rotateFaces(rightPiece, Math.PI))
      continue
    }
    const left = boundsOf(faces.flatMap((face) => face.points))
    const right = boundsOf(rightPiece.flatMap((face) => face.points))
    const shifted = translateFaces(
      rightPiece,
      left.maxX + FLOWER_GAP - right.minX,
      (left.minY + left.maxY) / 2 - (right.minY + right.maxY) / 2
    )
    faces = [...faces, ...shifted]
  }
  faces = alignFaces(faces)
  return {
    solid,
    faces,
    tabs: placeTabs(solid, faces),
    folds: foldEdges(solid),
  }
}

export function fitNet(net: PaperNet, page: PageSize): FittedNet {
  const area = printableArea(page)
  const points = [
    ...net.faces.flatMap((face) => face.points),
    ...net.tabs.flatMap((tab) => tab.points),
  ]
  const bounds = boundsOf(points)
  const width = Math.max(bounds.maxX - bounds.minX, 1e-6)
  const height = Math.max(bounds.maxY - bounds.minY, 1e-6)
  const scale = Math.min(area.widthMm / width, area.heightMm / height)
  const drawnWidth = width * scale
  const drawnHeight = height * scale
  const offset = {
    x: (page.widthMm - drawnWidth) / 2 - bounds.minX * scale,
    y: PAGE_TOP(page) + (area.heightMm - drawnHeight) / 2 - bounds.minY * scale,
  }
  const place = (point: Point): Point => ({
    x: point.x * scale + offset.x,
    y: point.y * scale + offset.y,
  })
  return {
    ...net,
    faces: net.faces.map((face) => ({
      faceIndex: face.faceIndex,
      points: face.points.map(place),
    })),
    tabs: net.tabs.map((tab) => ({
      ...tab,
      points: tab.points.map(place),
    })),
    scale,
    offset,
    finishedMm: net.solid.inradius * 2 * scale,
    page,
  }
}

function PAGE_TOP(page: PageSize): number {
  void page
  return 10 + 14
}

export function netFitsPage(fitted: FittedNet): boolean {
  const area = printableArea(fitted.page)
  const points = [
    ...fitted.faces.flatMap((face) => face.points),
    ...fitted.tabs.flatMap((tab) => tab.points),
  ]
  const bounds = boundsOf(points)
  const top = PAGE_TOP(fitted.page)
  return (
    bounds.minX >= 10 - 0.2 &&
    bounds.maxX <= fitted.page.widthMm - 10 + 0.2 &&
    bounds.minY >= top - 0.2 &&
    bounds.maxY <= top + area.heightMm + 0.2
  )
}

export function facesOverlap(fitted: FittedNet): boolean {
  for (let i = 0; i < fitted.faces.length; i += 1) {
    for (let j = i + 1; j < fitted.faces.length; j += 1) {
      if (polygonsOverlap(fitted.faces[i]!.points, fitted.faces[j]!.points)) {
        const shared = fitted.faces[i]!.points.filter((point) =>
          fitted.faces[j]!.points.some(
            (other) => pointDistance(point, other) < 0.05
          )
        )
        if (shared.length < 2) return true
      }
    }
  }
  for (const tab of fitted.tabs) {
    for (const face of fitted.faces) {
      if (face.faceIndex === tab.faceIndex) continue
      if (polygonsOverlap(tab.points, face.points)) return true
    }
  }
  for (let i = 0; i < fitted.tabs.length; i += 1) {
    for (let j = i + 1; j < fitted.tabs.length; j += 1) {
      if (polygonsOverlap(fitted.tabs[i]!.points, fitted.tabs[j]!.points)) {
        return true
      }
    }
  }
  return false
}
