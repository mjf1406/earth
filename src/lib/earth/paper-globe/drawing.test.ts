import { describe, expect, it } from "vite-plus/test"

import { parseLand } from "@/lib/earth/land"
import landGeoText from "../../../../public/data/land.geojson?raw"

import { buildPaperGlobeDrawing, printLinesFor } from "./drawing"
import { PAGE_PRESETS } from "./page-size"

const land = parseLand(
  JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]
)

describe("paper globe drawing", () => {
  it("builds transformed faces, lines, and markers", () => {
    const drawing = buildPaperGlobeDrawing(
      "icosahedron",
      PAGE_PRESETS.letter,
      land,
      []
    )
    expect(drawing.faces).toHaveLength(20)
    expect(drawing.faces.some((face) => face.land.length > 0)).toBe(true)
    expect(drawing.faces[0]?.lines).toHaveLength(7)
    expect(drawing.markers).toHaveLength(7)
    expect(drawing.answerMarkers).toHaveLength(7)
    expect(drawing.tabs.length).toBeGreaterThan(0)
  })

  it("places markers only for the selected lines", () => {
    const drawing = buildPaperGlobeDrawing(
      "dodecahedron",
      PAGE_PRESETS.a4,
      land,
      [],
      ["equator", "prime-meridian"]
    )
    expect(drawing.markers.map((marker) => marker.lineId)).toEqual([
      "equator",
      "prime-meridian",
    ])
    expect(drawing.markers.map((marker) => marker.number)).toEqual([1, 2])
    expect(drawing.answerMarkers).toHaveLength(7)
    expect(printLinesFor(["arctic-circle"])).toHaveLength(1)
  })

  it("builds an octahedron drawing with every line marker", () => {
    const drawing = buildPaperGlobeDrawing(
      "octahedron",
      PAGE_PRESETS.letter,
      land,
      []
    )
    expect(drawing.faces).toHaveLength(8)
    expect(drawing.faces.some((face) => face.land.length > 0)).toBe(true)
    expect(drawing.markers).toHaveLength(7)
    expect(drawing.tabs).toHaveLength(6)
  })
})
