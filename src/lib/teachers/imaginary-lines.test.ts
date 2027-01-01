import { describe, expect, it } from "vite-plus/test"

import { NAMED_LINE_ORDER } from "@/lib/earth/named-lines"
import { PAGE_PRESETS } from "@/lib/teachers/page-size"

import { imaginaryLinesLayout, placeLineMarkers } from "./imaginary-lines"
import { boxContains } from "./worksheet-map"

describe("imaginary lines sheet", () => {
  it("places a marker for every named line inside the map", () => {
    for (const page of Object.values(PAGE_PRESETS)) {
      const layout = imaginaryLinesLayout(page)
      for (const center of ["pacific", "atlantic"] as const) {
        const markers = placeLineMarkers(layout.map, center, NAMED_LINE_ORDER)
        expect(markers).toHaveLength(7)
        for (const marker of markers) {
          expect(
            boxContains(layout.map, {
              x: marker.point.x,
              y: marker.point.y,
              width: 0,
              height: 0,
            })
          ).toBe(true)
        }
      }
    }
  })
})
