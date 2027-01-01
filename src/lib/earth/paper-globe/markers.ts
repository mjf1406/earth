import { projectOnFace } from "./face-map"
import type { FittedNet } from "./net"
import { PRINT_LINES, type PrintLine } from "./print-lines"
import type { Point } from "./vec"
import { polygonCentroid } from "./vec"

export type LineMarker = {
  lineId: PrintLine["id"]
  number: number
  faceIndex: number
  point: Point
}

function distanceToSegment(point: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = dx * dx + dy * dy || 1
  const t = Math.max(
    0,
    Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length)
  )
  return Math.hypot(point.x - (a.x + dx * t), point.y - (a.y + dy * t))
}

export function distanceToEdges(point: Point, polygon: Point[]): number {
  let best = Infinity
  for (let index = 0; index < polygon.length; index += 1) {
    best = Math.min(
      best,
      distanceToSegment(
        point,
        polygon[index]!,
        polygon[(index + 1) % polygon.length]!
      )
    )
  }
  return best
}

function insideFace(point: Point, polygon: Point[]): boolean {
  const center = polygonCentroid(polygon)
  for (let index = 0; index < polygon.length; index += 1) {
    const a = polygon[index]!
    const b = polygon[(index + 1) % polygon.length]!
    const crossPoint =
      (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x)
    const crossCenter =
      (b.x - a.x) * (center.y - a.y) - (b.y - a.y) * (center.x - a.x)
    if (crossPoint * crossCenter < 0) return false
  }
  return true
}

export function placeMarkers(
  fitted: FittedNet,
  clearanceMm = 2.2,
  lines: PrintLine[] = PRINT_LINES
): LineMarker[] {
  const markers: LineMarker[] = []
  for (const line of lines) {
    let best: LineMarker | null = null
    let bestScore = -Infinity
    for (const face of fitted.faces) {
      const solidFace = fitted.solid.faces[face.faceIndex]!
      for (const sample of line.points) {
        const point = projectOnFace(
          fitted.solid,
          solidFace,
          face.points,
          sample.lon,
          sample.lat
        )
        if (!point || !insideFace(point, face.points)) continue
        const clearance = distanceToEdges(point, face.points)
        if (clearance < clearanceMm) continue
        const awayFromOthers = markers.every(
          (marker) =>
            Math.hypot(marker.point.x - point.x, marker.point.y - point.y) > 6
        )
        const score = clearance + (awayFromOthers ? 4 : 0)
        if (score > bestScore) {
          bestScore = score
          best = {
            lineId: line.id,
            number: line.number,
            faceIndex: face.faceIndex,
            point,
          }
        }
      }
    }
    if (best) markers.push(best)
  }
  return markers
}
