import type { NamedLineId } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"

import {
  drawFace,
  faceTransform,
  projectOnFace,
  transformPath,
} from "./face-map"
import { placeMarkers, type LineMarker } from "./markers"
import { buildNet, fitNet, type FittedNet } from "./net"
import type { PageSize } from "./page-size"
import { PRINT_LINES } from "./print-lines"
import type { SolidId } from "./solids"
import type { Point } from "./vec"

export type DrawnLandPath = {
  d: string
  ice: boolean
}

export type DrawnLinePath = {
  id: NamedLineId
  d: string
}

export type DrawnEdge = {
  x1: number
  y1: number
  x2: number
  y2: number
  fold: boolean
}

export type DrawnFace = {
  faceIndex: number
  outline: string
  land: DrawnLandPath[]
  lakes: string[]
  lines: DrawnLinePath[]
  edges: DrawnEdge[]
}

export type PaperGlobeGeometry = {
  fitted: FittedNet
  faces: DrawnFace[]
  tabs: string[]
}

export type PaperGlobeDrawing = PaperGlobeGeometry & {
  markers: LineMarker[]
  answerMarkers: LineMarker[]
}

export function polygonPath(points: Point[]): string {
  return `${points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join("")}Z`
}

export function linePath(
  fitted: FittedNet,
  faceIndex: number,
  points: Array<{ lat: number; lon: number }>
): string {
  const face = fitted.faces.find((item) => item.faceIndex === faceIndex)!
  const solidFace = fitted.solid.faces[faceIndex]!
  let d = ""
  let drawing = false
  let previous: Point | null = null
  for (const sample of points) {
    const point = projectOnFace(
      fitted.solid,
      solidFace,
      face.points,
      sample.lon,
      sample.lat
    )
    if (!point) {
      drawing = false
      previous = null
      continue
    }
    if (
      previous &&
      Math.hypot(point.x - previous.x, point.y - previous.y) > 18
    ) {
      drawing = false
    }
    d += `${drawing ? "L" : "M"}${point.x.toFixed(2)},${point.y.toFixed(2)}`
    drawing = true
    previous = point
  }
  return d
}

export function printLinesFor(ids: readonly NamedLineId[]) {
  const selected = new Set(ids)
  return PRINT_LINES.filter((line) => selected.has(line.id))
}

export function buildPaperGlobeGeometry(
  solidId: SolidId,
  page: PageSize,
  land: LandPolygon[],
  lakes: LandPolygon[]
): PaperGlobeGeometry {
  const fitted = fitNet(buildNet(solidId), page)
  const faces = fitted.faces.map((face) => {
    const solidFace = fitted.solid.faces[face.faceIndex]!
    const drawing = drawFace(fitted.solid, solidFace, land, lakes)
    const mapPoint = faceTransform(fitted.solid, solidFace, face.points)
    return {
      faceIndex: face.faceIndex,
      outline: polygonPath(face.points),
      land: drawing.land.map((path, index) => ({
        d: transformPath(path, mapPoint),
        ice: Boolean(drawing.ice[index]),
      })),
      lakes: drawing.lakes.map((path) => transformPath(path, mapPoint)),
      lines: PRINT_LINES.map((line) => ({
        id: line.id,
        d: linePath(fitted, face.faceIndex, line.points),
      })),
      edges: face.points.map((point, index) => {
        const next = face.points[(index + 1) % face.points.length]!
        const a = solidFace.vertices[index]!
        const b = solidFace.vertices[(index + 1) % solidFace.vertices.length]!
        const fold = fitted.folds.some(
          ([left, right]) =>
            (left === a && right === b) || (left === b && right === a)
        )
        return {
          x1: point.x,
          y1: point.y,
          x2: next.x,
          y2: next.y,
          fold,
        }
      }),
    }
  })
  return {
    fitted,
    faces,
    tabs: fitted.tabs.map((tab) => polygonPath(tab.points)),
  }
}

export function withPaperGlobeMarkers(
  geometry: PaperGlobeGeometry,
  visibleLineIds: readonly NamedLineId[]
): PaperGlobeDrawing {
  return {
    ...geometry,
    markers: placeMarkers(geometry.fitted, 2.2, printLinesFor(visibleLineIds)),
    answerMarkers: placeMarkers(geometry.fitted),
  }
}

export function buildPaperGlobeDrawing(
  solidId: SolidId,
  page: PageSize,
  land: LandPolygon[],
  lakes: LandPolygon[],
  visibleLineIds: readonly NamedLineId[] = PRINT_LINES.map((line) => line.id)
): PaperGlobeDrawing {
  return withPaperGlobeMarkers(
    buildPaperGlobeGeometry(solidId, page, land, lakes),
    visibleLineIds
  )
}
