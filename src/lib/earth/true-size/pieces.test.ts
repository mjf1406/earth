import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries } from "@/lib/earth/countries"
import { PAGE_PRESETS } from "@/lib/teachers/page-size"
import countriesGeoText from "../../../../public/data/countries.geojson?raw"
import microstatesGeoText from "../../../../public/data/countries-microstates.geojson?raw"

import {
  matScale,
  packPieces,
  PIECE_ORDER,
  piecesOverlap,
  trueSizePieces,
} from "./pieces"

const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseClassroomCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<
    typeof parseClassroomCountries
  >[1]
)

describe("true-size pieces", () => {
  it("builds every cutout from the largest landmass", () => {
    const pieces = trueSizePieces(countries)
    expect(pieces.map((piece) => piece.id)).toEqual(PIECE_ORDER)
    const africa = pieces.find((piece) => piece.id === "africa")!
    const europe = pieces.find((piece) => piece.id === "europe")!
    expect(africa.polygons.length).toBeGreaterThan(10)
    expect(europe.polygons.length).toBeGreaterThan(10)
    expect(
      pieces.find((piece) => piece.id === "greenland")?.polygons
    ).toHaveLength(1)
  })

  it("packs pieces at the mat equator scale without overlap", () => {
    const pieces = trueSizePieces(countries)
    for (const preset of Object.values(PAGE_PRESETS)) {
      const packed = packPieces(pieces, preset, matScale(preset))
      expect(packed).not.toBeNull()
      expect(packed).toHaveLength(PIECE_ORDER.length)
      expect(piecesOverlap(packed!)).toBe(false)
      for (const piece of packed!) {
        expect(piece.path.length).toBeGreaterThan(10)
        expect(piece.outline.length).toBeGreaterThan(10)
        expect(piece.x).toBeGreaterThanOrEqual(10)
        expect(piece.y).toBeGreaterThanOrEqual(10)
        expect(piece.x + piece.width).toBeLessThanOrEqual(preset.widthMm - 10)
        expect(piece.y + piece.height + 5).toBeLessThanOrEqual(
          preset.heightMm - 10
        )
      }
    }
  })
})
