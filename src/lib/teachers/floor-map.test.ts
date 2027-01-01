import { describe, expect, it } from "vite-plus/test"

import { PAGE_PRESETS } from "@/lib/teachers/page-size"

import {
  assembledFloorSize,
  DEFAULT_FLOOR_GRID,
  FLOOR_GRID_ORDER,
  FLOOR_GRIDS,
  floorLabelCards,
  floorTiles,
  latitudeBoundaries,
  longitudeBoundaries,
  overviewBox,
  overviewProjection,
  tileMapBox,
  tileProjection,
  tileRangeLabel,
  tilesCoverGlobe,
} from "./floor-map"

describe("floor map", () => {
  it("covers the globe with equal tiles and no gaps", () => {
    for (const id of FLOOR_GRID_ORDER) {
      const grid = FLOOR_GRIDS[id]
      expect(tilesCoverGlobe(grid)).toBe(true)
      const tiles = floorTiles(grid)
      expect(tiles).toHaveLength(grid.cols * grid.rows)
      for (let index = 1; index < tiles.length; index += 1) {
        const previous = tiles[index - 1]!
        const tile = tiles[index]!
        if (tile.row === previous.row) {
          expect(tile.lonMin).toBe(previous.lonMax)
        }
      }
      expect(latitudeBoundaries(grid)[0]).toBe(90)
      expect(latitudeBoundaries(grid).at(-1)).toBe(-90)
      expect(longitudeBoundaries(grid)[0]).toBe(-180)
      expect(longitudeBoundaries(grid).at(-1)).toBe(180)
    }
  })

  it("uses 24 tiles by default and labels each range", () => {
    expect(DEFAULT_FLOOR_GRID).toBe("24")
    const tiles = floorTiles(FLOOR_GRIDS["24"])
    const westTile = tiles[0]!
    const eastTile = tiles[FLOOR_GRIDS["24"].cols - 1]!
    expect(tileRangeLabel(westTile)).toBe("180°W to 120°W, 90°N to 45°N")
    expect(tileRangeLabel(eastTile)).toBe("120°E to 180°E, 90°N to 45°N")
  })

  it("keeps every tile the same size and projects corners onto the box", () => {
    for (const preset of Object.values(PAGE_PRESETS)) {
      for (const id of FLOOR_GRID_ORDER) {
        const grid = FLOOR_GRIDS[id]
        const box = tileMapBox(preset, grid)
        const size = assembledFloorSize(grid, preset)
        expect(size.widthMm).toBeCloseTo(box.width * grid.cols)
        expect(size.heightMm).toBeCloseTo(box.height * grid.rows)
        expect(box.width / box.height).toBeCloseTo(grid.lonSpan / grid.latSpan)
        const tile = floorTiles(grid)[7] ?? floorTiles(grid)[0]!
        const projection = tileProjection(tile, box)
        const nw = projection([tile.lonMin, tile.latMax])
        const se = projection([tile.lonMax, tile.latMin])
        expect(nw?.[0]).toBeCloseTo(box.x, 5)
        expect(nw?.[1]).toBeCloseTo(box.y, 5)
        expect(se?.[0]).toBeCloseTo(box.x + box.width, 5)
        expect(se?.[1]).toBeCloseTo(box.y + box.height, 5)
      }
    }
  })

  it("prints edge cards plus equator and prime meridian strips", () => {
    const cards = floorLabelCards(FLOOR_GRIDS["24"])
    expect(cards.filter((card) => card.kind === "latitude")).toHaveLength(5)
    expect(cards.filter((card) => card.kind === "longitude")).toHaveLength(7)
    expect(cards.some((card) => card.text === "Equator")).toBe(true)
    expect(cards.some((card) => card.text === "Prime Meridian")).toBe(true)
    expect(cards.some((card) => card.text === "180°W")).toBe(true)
    expect(cards.some((card) => card.text === "180°E")).toBe(true)
  })

  it("fits the answer-key overview on the page", () => {
    const page = PAGE_PRESETS.letter
    const box = overviewBox(page)
    const projection = overviewProjection(box)
    const west = projection([-180, 0])
    const east = projection([180, 0])
    expect(west?.[0]).toBeCloseTo(box.x, 4)
    expect(east?.[0]).toBeCloseTo(box.x + box.width, 4)
  })
})
