import { geoAzimuthalEqualArea, geoPath, type GeoProjection } from "d3-geo"

import type { LandPolygon } from "../land"
import { coastlineEdges } from "../landmass"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "../../teachers/page-size"

import { FOSSIL_CLUES, type FossilClue } from "./fossils"
import { isUralSeam, type PangaeaPiece, type PangaeaPieceId } from "./pieces"
import { ILLUSTRATIVE_ROTATIONS, PUBLISHED_ROTATIONS } from "./rotations"
import { rotateLonLat, rotatePolygons, type Mat3 } from "./rotation"

export type AnswerKeyMode = "published" | "illustrative" | "none"

export type KeyPieceDrawing = {
  id: PangaeaPieceId
  label: string
  path: string
  outline: string
}

export type KeyFossilDrawing = {
  clue: FossilClue
  x: number
  y: number
}

export type PangaeaKeyDrawing = {
  pieces: KeyPieceDrawing[]
  fossils: KeyFossilDrawing[]
  projection: GeoProjection
}

const KEY_NOTE_MM = 22

export function rotationsFor(
  mode: Exclude<AnswerKeyMode, "none">
): Record<PangaeaPieceId, Mat3> {
  return mode === "illustrative" ? ILLUSTRATIVE_ROTATIONS : PUBLISHED_ROTATIONS
}

function polygonFeature(polygon: LandPolygon) {
  return {
    type: "Feature" as const,
    properties: {},
    geometry: {
      type: "Polygon" as const,
      coordinates: [polygon.outer, ...polygon.holes],
    },
  }
}

function rotatedPieces(
  pieces: PangaeaPiece[],
  mode: Exclude<AnswerKeyMode, "none">
): PangaeaPiece[] {
  const rotations = rotationsFor(mode)
  return pieces.map((piece) => ({
    ...piece,
    polygons: rotatePolygons(piece.polygons, rotations[piece.id]),
  }))
}

function keyBox(page: PageSize) {
  return {
    x: PAGE_MARGIN_MM,
    y: PAGE_MARGIN_MM + HEADING_MM,
    width: page.widthMm - PAGE_MARGIN_MM * 2,
    height: page.heightMm - PAGE_MARGIN_MM * 2 - HEADING_MM - KEY_NOTE_MM,
  }
}

export function drawPangaeaKey(
  pieces: PangaeaPiece[],
  page: PageSize,
  mode: Exclude<AnswerKeyMode, "none">,
  showFossils: boolean
): PangaeaKeyDrawing {
  const moved = rotatedPieces(pieces, mode)
  const box = keyBox(page)
  const collection = {
    type: "FeatureCollection" as const,
    features: moved.flatMap((piece) =>
      piece.polygons.map((polygon) => polygonFeature(polygon))
    ),
  }
  const projection = geoAzimuthalEqualArea()
    .rotate([-15, 5])
    .fitExtent(
      [
        [box.x, box.y],
        [box.x + box.width, box.y + box.height],
      ],
      collection
    )
    .precision(0.2)
  const path = geoPath(projection)
  const rotations = rotationsFor(mode)
  const drawings: KeyPieceDrawing[] = pieces.map((piece) => {
    const movedPiece = moved.find((item) => item.id === piece.id)!
    const fills = movedPiece.polygons
      .map((polygon) => path(polygonFeature(polygon)))
      .filter((d): d is string => Boolean(d))
    const outline = coastlineEdges(
      piece.polygons,
      piece.id === "eurasia" ? isUralSeam : undefined
    )
      .map(([a, b]) =>
        path({
          type: "LineString",
          coordinates: [
            rotateLonLat(a, rotations[piece.id]),
            rotateLonLat(b, rotations[piece.id]),
          ],
        })
      )
      .filter((d): d is string => Boolean(d))
      .join(" ")
    return {
      id: piece.id,
      label: piece.label,
      path: fills.join(" "),
      outline,
    }
  })
  const fossils: KeyFossilDrawing[] = []
  if (showFossils) {
    for (const clue of FOSSIL_CLUES) {
      const point = rotateLonLat([clue.lon, clue.lat], rotations[clue.pieceId])
      const projected = projection(point)
      if (!projected) continue
      fossils.push({ clue, x: projected[0], y: projected[1] })
    }
  }
  return { pieces: drawings, fossils, projection }
}
