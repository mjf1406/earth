import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries } from "@/lib/earth/countries"
import { PAGE_PRESETS } from "@/lib/teachers/page-size"
import countriesGeoText from "../../../../public/data/countries.geojson?raw"
import microstatesGeoText from "../../../../public/data/countries-microstates.geojson?raw"

import {
  packPangaeaPages,
  PANGAEA_PIECE_ORDER,
  pangaeaPieceScale,
  pangaeaPieces,
  pangaeaPiecesOverlap,
} from "./pieces"
import { FOSSIL_CLUES } from "./fossils"
import { pointInPolygons } from "@/lib/earth/land"
import {
  angularDistanceDeg,
  identityMatrix,
  rotateLonLat,
  solveRotation,
} from "./rotation"
import { PUBLISHED_ROTATIONS } from "./rotations"

const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseClassroomCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<
    typeof parseClassroomCountries
  >[1]
)

describe("pangaea pieces", () => {
  it("builds all eight landmasses", () => {
    const pieces = pangaeaPieces(countries)
    expect(pieces.map((piece) => piece.id)).toEqual(PANGAEA_PIECE_ORDER)
    for (const piece of pieces) {
      expect(piece.polygons.length).toBeGreaterThan(0)
    }
    const africa = pieces.find((piece) => piece.id === "africa")!
    const india = pieces.find((piece) => piece.id === "india")!
    expect(africa.polygons.length).toBeGreaterThan(10)
    expect(india.polygons.length).toBeGreaterThan(1)
  })

  it("fits every piece on each preset page and packs without overlap", () => {
    const pieces = pangaeaPieces(countries)
    for (const preset of Object.values(PAGE_PRESETS)) {
      const scale = pangaeaPieceScale(pieces, preset)
      const pages = packPangaeaPages(pieces, preset, scale)
      expect(pages).not.toBeNull()
      const packed = pages!.flat()
      expect(packed).toHaveLength(PANGAEA_PIECE_ORDER.length)
      for (const pagePieces of pages!) {
        expect(pangaeaPiecesOverlap(pagePieces)).toBe(false)
        for (const piece of pagePieces) {
          expect(piece.path.length).toBeGreaterThan(10)
          expect(piece.outline.length).toBeGreaterThan(10)
          expect(piece.x).toBeGreaterThanOrEqual(10)
          expect(piece.y).toBeGreaterThanOrEqual(10)
          expect(piece.x + piece.width).toBeLessThanOrEqual(preset.widthMm - 10)
          expect(piece.y + piece.height).toBeLessThanOrEqual(
            preset.heightMm - 10
          )
        }
      }
    }
  })

  it("keeps distances after a solved rotation", () => {
    const from: Array<[number, number]> = [
      [-100, 40],
      [-80, 30],
      [-110, 50],
    ]
    const to: Array<[number, number]> = [
      [-10, 10],
      [5, 0],
      [-20, 20],
    ]
    const matrix = solveRotation(from, to)
    const movedA = rotateLonLat(from[0]!, matrix)
    const movedB = rotateLonLat(from[1]!, matrix)
    expect(angularDistanceDeg(movedA, movedB)).toBeCloseTo(
      angularDistanceDeg(from[0]!, from[1]!),
      5
    )
    const identity = identityMatrix()
    expect(rotateLonLat([12, 34], identity)[0]).toBeCloseTo(12, 5)
    expect(rotateLonLat([12, 34], identity)[1]).toBeCloseTo(34, 5)
    const africa = rotateLonLat([20, 5], PUBLISHED_ROTATIONS.africa)
    const africa2 = rotateLonLat([25, -20], PUBLISHED_ROTATIONS.africa)
    expect(angularDistanceDeg(africa, africa2)).toBeCloseTo(
      angularDistanceDeg([20, 5], [25, -20]),
      4
    )
  })

  it("places every fossil clue on its landmass", () => {
    const pieces = pangaeaPieces(countries)
    for (const clue of FOSSIL_CLUES) {
      const piece = pieces.find((item) => item.id === clue.pieceId)
      expect(piece).toBeDefined()
      expect(pointInPolygons(piece!.polygons, clue.lon, clue.lat)).toBe(true)
    }
  })
})
