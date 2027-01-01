import { describe, expect, it } from "vite-plus/test"

import {
  CLASSROOM_PROJECTIONS,
  EQUAL_EARTH_UN_NOTE,
  projectionCaption,
} from "./projections"

describe("home projections", () => {
  it("lists the eleven home projections with names and years in order", () => {
    expect(CLASSROOM_PROJECTIONS.map(projectionCaption)).toEqual([
      "Gott, Goldberg and Vanderbei’s, 2021",
      "Equal Earth, 2018",
      "Gall–Peters, 1973",
      "Boggs eumorphic, 1929",
      "Van der Grinten, 1904",
      "Peirce quincuncial, 1879",
      "Gauss–Krüger, 1822",
      "Mercator, 1569",
      "Ortelius oval, 1540",
      "Stereographic, 150 BC",
      "Gnomonic, 580 BC",
    ])
  })

  it("adds the UN note and CNN link only to Equal Earth", () => {
    const withNotes = CLASSROOM_PROJECTIONS.filter(
      (projection) => projection.note
    )

    expect(withNotes).toHaveLength(1)
    expect(withNotes[0]?.id).toBe("equal-earth")
    expect(withNotes[0]?.note).toEqual(EQUAL_EARTH_UN_NOTE)
  })

  it("creates a projection for every home map", () => {
    for (const projection of CLASSROOM_PROJECTIONS) {
      expect(projection.create()).toBeTruthy()
    }
  })
})
