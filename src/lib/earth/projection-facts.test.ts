import { describe, expect, it } from "vite-plus/test"

import { CLASSROOM_PROJECTIONS } from "./projections"
import {
  PROJECTION_FACTS,
  PROJECTION_TIMELINE,
  projectionFact,
} from "./projection-facts"

describe("projection facts", () => {
  it("covers every home projection with who, when, why, and a source", () => {
    expect(Object.keys(PROJECTION_FACTS).sort()).toEqual(
      CLASSROOM_PROJECTIONS.map((projection) => projection.id).sort()
    )
    for (const projection of CLASSROOM_PROJECTIONS) {
      const fact = projectionFact(projection.id)
      expect(fact.id).toBe(projection.id)
      expect(fact.who.length).toBeGreaterThan(8)
      expect(fact.when.length).toBeGreaterThan(3)
      expect(fact.why.length).toBeGreaterThan(12)
      expect(fact.keeps.length).toBeGreaterThan(8)
      expect(fact.changes.length).toBeGreaterThan(8)
      expect(fact.source.href.startsWith("https://")).toBe(true)
    }
  })

  it("lists the maps from oldest to newest", () => {
    expect(PROJECTION_TIMELINE.map((projection) => projection.id)).toEqual([
      "gnomonic",
      "stereographic",
      "ortelius-oval",
      "mercator",
      "gauss-kruger",
      "peirce-quincuncial",
      "van-der-grinten",
      "boggs-eumorphic",
      "gall-peters",
      "equal-earth",
      "gott-goldberg-vanderbei",
    ])
  })
})
