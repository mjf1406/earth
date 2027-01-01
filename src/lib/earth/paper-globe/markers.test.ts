import { describe, expect, it } from "vite-plus/test"

import { distanceToEdges, placeMarkers } from "./markers"
import { buildNet, fitNet } from "./net"
import { PAGE_PRESETS } from "./page-size"
import { PRINT_LINES } from "./print-lines"

describe("line markers", () => {
  it("places every number inside a face and clear of its edges", () => {
    for (const id of ["icosahedron", "dodecahedron", "octahedron"] as const) {
      const fitted = fitNet(buildNet(id), PAGE_PRESETS.letter)
      const markers = placeMarkers(fitted)
      expect(markers).toHaveLength(7)
      const subset = placeMarkers(
        fitted,
        2.2,
        PRINT_LINES.filter((line) => line.id === "equator")
      )
      expect(subset).toHaveLength(1)
      expect(subset[0]?.number).toBe(1)
      for (const marker of markers) {
        const face = fitted.faces.find(
          (item) => item.faceIndex === marker.faceIndex
        )!
        expect(distanceToEdges(marker.point, face.points)).toBeGreaterThan(2)
      }
    }
  })
})
