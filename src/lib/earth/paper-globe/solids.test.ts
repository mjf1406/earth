import { describe, expect, it } from "vite-plus/test"

import { paperSolid } from "./solids"

describe("paper solids", () => {
  it("builds an icosahedron with a vertex at each pole", () => {
    const solid = paperSolid("icosahedron")
    expect(solid.vertices).toHaveLength(12)
    expect(solid.faces).toHaveLength(20)
    expect(solid.edges).toHaveLength(30)
    expect(solid.vertices.some((vertex) => vertex.y > 0.99)).toBe(true)
    expect(solid.vertices.some((vertex) => vertex.y < -0.99)).toBe(true)
    expect(solid.faces.every((face) => face.vertices.length === 3)).toBe(true)
  })

  it("builds a dodecahedron with a face on each pole", () => {
    const solid = paperSolid("dodecahedron")
    expect(solid.vertices).toHaveLength(20)
    expect(solid.faces).toHaveLength(12)
    expect(solid.edges).toHaveLength(30)
    expect(solid.faces.every((face) => face.vertices.length === 5)).toBe(true)
    const north = solid.faces.reduce((best, face) =>
      face.center.y > best.center.y ? face : best
    )
    const south = solid.faces.reduce((best, face) =>
      face.center.y < best.center.y ? face : best
    )
    expect(north.center.y).toBeGreaterThan(0.99)
    expect(south.center.y).toBeLessThan(-0.99)
  })

  it("gives every edge exactly two faces", () => {
    for (const id of ["icosahedron", "dodecahedron"] as const) {
      const solid = paperSolid(id)
      expect(solid.edges.every((edge) => edge.faces[1] >= 0)).toBe(true)
    }
  })
})
