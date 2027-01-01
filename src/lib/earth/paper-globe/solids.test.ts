import { describe, expect, it } from "vite-plus/test"

import { xyzToLatLon } from "@/lib/earth/geo-math"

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

  it("builds an octahedron with a face on each pole", () => {
    const solid = paperSolid("octahedron")
    expect(solid.vertices).toHaveLength(6)
    expect(solid.faces).toHaveLength(8)
    expect(solid.edges).toHaveLength(12)
    expect(solid.faces.every((face) => face.vertices.length === 3)).toBe(true)
    const north = solid.faces.reduce((best, face) =>
      face.center.y > best.center.y ? face : best
    )
    const south = solid.faces.reduce((best, face) =>
      face.center.y < best.center.y ? face : best
    )
    expect(north.center.y).toBeGreaterThan(0.99)
    expect(south.center.y).toBeLessThan(-0.99)
    const cornerLons = solid.vertices.map(
      (vertex) => xyzToLatLon(vertex.x, vertex.y, vertex.z).lon
    )
    for (const lon of cornerLons) {
      const fromPrime = Math.min(Math.abs(lon), 360 - Math.abs(lon))
      const fromDate = Math.abs(Math.abs(lon) - 180)
      expect(Math.min(fromPrime, fromDate)).toBeGreaterThan(20)
    }
  })

  it("gives every edge exactly two faces", () => {
    for (const id of ["icosahedron", "dodecahedron", "octahedron"] as const) {
      const solid = paperSolid(id)
      expect(solid.edges.every((edge) => edge.faces[1] >= 0)).toBe(true)
    }
  })
})
