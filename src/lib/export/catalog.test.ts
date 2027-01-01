import { describe, expect, it } from "vite-plus/test"

import { EXPORT_CATALOG, catalogItemById, catalogMatchesQuery } from "./catalog"
import { createStubContext, drawScene } from "./draw-scene"
import { sceneStateFromItem } from "./scene-state"

describe("EXPORT_CATALOG", () => {
  it("gives every item a unique id", () => {
    const ids = EXPORT_CATALOG.map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("lists the core lesson stills and animations", () => {
    const ids = new Set(EXPORT_CATALOG.map((item) => item.id))
    for (const id of [
      "lines-equator",
      "hemispheres-all-four",
      "continents-world-map",
      "oceans-world-ocean",
      "grid-labeled",
      "projection-equal-earth",
      "real-earth-day",
      "lines-spin",
      "maps-unroll-mercator",
      "real-earth-squish-motion",
    ]) {
      expect(ids.has(id)).toBe(true)
    }
  })

  it("matches search against titles and keywords", () => {
    const item = catalogItemById("lines-equator")
    expect(item).toBeDefined()
    expect(catalogMatchesQuery(item!, "equator")).toBe(true)
    expect(catalogMatchesQuery(item!, "zzzz")).toBe(false)
  })

  it("draws every catalog item against a stub canvas", () => {
    const context = createStubContext()
    const data = { land: [], lakes: [], countries: [], images: {} }
    for (const item of EXPORT_CATALOG) {
      expect(() =>
        drawScene(context, {
          state: sceneStateFromItem(item),
          time: item.kind === "animation" ? 0.5 : 0,
          theme: "dark",
          width: 1280,
          height: 720,
          background: true,
          data,
          item,
        })
      ).not.toThrow()
    }
  })
})
