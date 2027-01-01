import { describe, expect, it } from "vite-plus/test"

import { xyzToLatLon } from "@/lib/earth/geo-math"
import { parseLand } from "@/lib/earth/land"
import landGeoText from "../../../../public/data/land.geojson?raw"

import { drawFace, faceTransform, projectOnFace } from "./face-map"
import { buildNet, fitNet } from "./net"
import { PAGE_PRESETS } from "./page-size"
import { paperSolid, sharedVertices } from "./solids"
import { PRINT_LINES } from "./print-lines"

const land = parseLand(
  JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]
)

describe("face maps", () => {
  it("draws land on the unfolded faces", () => {
    const solid = paperSolid("icosahedron")
    const drawings = solid.faces.map((face) => drawFace(solid, face, land, []))
    expect(drawings.some((drawing) => drawing.land.length > 0)).toBe(true)
  })

  it("meets shared edges at the same place on both faces", () => {
    for (const id of ["icosahedron", "dodecahedron", "octahedron"] as const) {
      const solid = paperSolid(id)
      const fitted = fitNet(buildNet(id), PAGE_PRESETS.a4)
      const placed = new Map(
        fitted.faces.map((face) => [face.faceIndex, face.points])
      )
      for (const face of solid.faces) {
        const parent = solid.foldTree.parent[face.index]
        if (parent == null) continue
        const shared = sharedVertices(solid.faces[parent]!, face)!
        for (const vertexIndex of shared) {
          const vertex = solid.vertices[vertexIndex]!
          const latLon = xyzToLatLon(vertex.x, vertex.y, vertex.z)
          const pointA = projectOnFace(
            solid,
            solid.faces[parent]!,
            placed.get(parent)!,
            latLon.lon,
            latLon.lat
          )
          const pointB = projectOnFace(
            solid,
            face,
            placed.get(face.index)!,
            latLon.lon,
            latLon.lat
          )
          expect(pointA!.x).toBeCloseTo(pointB!.x, 1)
          expect(pointA!.y).toBeCloseTo(pointB!.y, 1)
        }
      }
    }
  })

  it("keeps each polar circle on one octahedron face", () => {
    const solid = paperSolid("octahedron")
    const arctic = PRINT_LINES.find((line) => line.id === "arctic-circle")!
    const antarctic = PRINT_LINES.find(
      (line) => line.id === "antarctic-circle"
    )!
    const north = solid.faces.reduce((best, face) =>
      face.center.y > best.center.y ? face : best
    )
    const south = solid.faces.reduce((best, face) =>
      face.center.y < best.center.y ? face : best
    )
    const fitted = fitNet(buildNet("octahedron"), PAGE_PRESETS.letter)
    const northPlaced = fitted.faces.find(
      (face) => face.faceIndex === north.index
    )!
    const southPlaced = fitted.faces.find(
      (face) => face.faceIndex === south.index
    )!
    for (const point of arctic.points) {
      expect(
        projectOnFace(solid, north, northPlaced.points, point.lon, point.lat)
      ).not.toBeNull()
    }
    for (const point of antarctic.points) {
      expect(
        projectOnFace(solid, south, southPlaced.points, point.lon, point.lat)
      ).not.toBeNull()
    }
  })

  it("keeps each polar circle on one dodecahedron face", () => {
    const solid = paperSolid("dodecahedron")
    const arctic = PRINT_LINES.find((line) => line.id === "arctic-circle")!
    const antarctic = PRINT_LINES.find(
      (line) => line.id === "antarctic-circle"
    )!
    const north = solid.faces.reduce((best, face) =>
      face.center.y > best.center.y ? face : best
    )
    const south = solid.faces.reduce((best, face) =>
      face.center.y < best.center.y ? face : best
    )
    const fitted = fitNet(buildNet("dodecahedron"), PAGE_PRESETS.letter)
    const northPlaced = fitted.faces.find(
      (face) => face.faceIndex === north.index
    )!
    const southPlaced = fitted.faces.find(
      (face) => face.faceIndex === south.index
    )!
    for (const point of arctic.points) {
      expect(
        projectOnFace(solid, north, northPlaced.points, point.lon, point.lat)
      ).not.toBeNull()
    }
    for (const point of antarctic.points) {
      expect(
        projectOnFace(solid, south, southPlaced.points, point.lon, point.lat)
      ).not.toBeNull()
    }
  })

  it("lists all seven print lines", () => {
    expect(PRINT_LINES).toHaveLength(7)
    expect(faceTransform).toBeTypeOf("function")
    expect(sharedVertices).toBeTypeOf("function")
  })
})
