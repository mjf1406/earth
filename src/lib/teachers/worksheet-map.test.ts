import { describe, expect, it } from "vite-plus/test"

import { parseLand } from "@/lib/earth/land"
import { PAGE_PRESETS } from "@/lib/teachers/page-size"
import landGeoText from "../../../public/data/land.geojson?raw"

import {
  drawWorksheetMap,
  equalEarthProjection,
  equirectangularProjection,
  projectLonLat,
  sphereBounds,
} from "./worksheet-map"

const land = parseLand(
  JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]
)

describe("worksheet map", () => {
  it("fits Equal Earth and equirectangular maps inside the box", () => {
    const page = PAGE_PRESETS.letter
    const box = {
      x: 12,
      y: 28,
      width: page.widthMm - 24,
      height: 120,
    }
    for (const projection of [
      equalEarthProjection(box),
      equirectangularProjection(box),
      equirectangularProjection(box, 150),
    ]) {
      const drawing = drawWorksheetMap(projection, land, [])
      expect(drawing.sphere.length).toBeGreaterThan(0)
      const [[minX, minY], [maxX, maxY]] = sphereBounds(projection)
      expect(minX).toBeGreaterThanOrEqual(box.x - 0.6)
      expect(minY).toBeGreaterThanOrEqual(box.y - 0.6)
      expect(maxX).toBeLessThanOrEqual(box.x + box.width + 0.6)
      expect(maxY).toBeLessThanOrEqual(box.y + box.height + 0.6)
      expect(drawing.land.length).toBeGreaterThan(0)
    }
  })

  it("projects the origin onto the fitted map", () => {
    const box = { x: 10, y: 20, width: 200, height: 100 }
    const point = projectLonLat(equirectangularProjection(box), 0, 0)
    expect(point).not.toBeNull()
    expect(point!.x).toBeGreaterThan(box.x)
    expect(point!.x).toBeLessThan(box.x + box.width)
    expect(point!.y).toBeGreaterThan(box.y)
    expect(point!.y).toBeLessThan(box.y + box.height)
  })
})
