import { describe, expect, it } from "vite-plus/test"

import { buildNet, facesOverlap, fitNet, netFitsPage } from "./net"
import { PAGE_PRESETS } from "./page-size"
import { paperSolid } from "./solids"

describe("paper net", () => {
  it("folds every edge or gives it exactly one tab", () => {
    for (const id of ["icosahedron", "dodecahedron", "octahedron"] as const) {
      const net = buildNet(id)
      const solid = paperSolid(id)
      expect(net.faces).toHaveLength(solid.faces.length)
      expect(net.folds.length + net.tabs.length).toBe(solid.edges.length)
      expect(net.tabs).toHaveLength(
        id === "icosahedron" ? 11 : id === "dodecahedron" ? 20 : 6
      )
    }
  })

  it("nests the octahedron flowers so the globe is larger than side-by-side pieces", () => {
    const fitted = fitNet(buildNet("octahedron"), PAGE_PRESETS.letter)
    expect(fitted.finishedMm).toBeGreaterThan(54)
  })

  it("keeps faces and tabs from overlapping and fits each preset", () => {
    for (const id of ["icosahedron", "dodecahedron", "octahedron"] as const) {
      const net = buildNet(id)
      for (const preset of Object.values(PAGE_PRESETS)) {
        const fitted = fitNet(net, preset)
        expect(facesOverlap(fitted)).toBe(false)
        expect(netFitsPage(fitted)).toBe(true)
        expect(fitted.finishedMm).toBeGreaterThan(40)
      }
      const custom = fitNet(net, { widthMm: 300, heightMm: 220 })
      expect(netFitsPage(custom)).toBe(true)
    }
  })
})
