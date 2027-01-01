import { describe, expect, it } from "vite-plus/test"

import boundaries from "../../../../public/data/plate-boundaries.json"
import platesJson from "../../../../public/data/plates.json"

import { atlanticRidgeNear, boundaryNear, plateAt } from "./pick"
import type { PlateBoundaries, PlateCatalog } from "./types"

const plates = (platesJson as unknown as PlateCatalog).plates
const plateBoundaries = boundaries as unknown as PlateBoundaries

describe("plate picking", () => {
  it("finds major plates, including across the date line and at Antarctica", () => {
    expect(plateAt(plates, { lat: 0, lon: -150 })?.id).toBe("pacific")
    expect(plateAt(plates, { lat: 10, lon: 170 })?.id).toBe("pacific")
    expect(plateAt(plates, { lat: -10, lon: -60 })?.id).toBe("south-america")
    expect(plateAt(plates, { lat: 5, lon: 20 })?.id).toBe("africa")
    expect(plateAt(plates, { lat: -80, lon: 0 })?.id).toBe("antarctica")
    expect(plateAt(plates, { lat: 40, lon: -100 })?.id).toBe("north-america")
  })

  it("finds each boundary type near a known classroom example", () => {
    expect(boundaryNear(plateBoundaries, { lat: 0, lon: -25 })).toBe("apart")
    expect(boundaryNear(plateBoundaries, { lat: -23, lon: -70 })).toBe(
      "together"
    )
    expect(boundaryNear(plateBoundaries, { lat: 36, lon: -120.5 })).toBe(
      "slide"
    )
  })

  it("accepts a click on the Mid-Atlantic Ridge and rejects a far ocean click", () => {
    expect(atlanticRidgeNear(plateBoundaries, { lat: 0, lon: -25 })).toBe(true)
    expect(atlanticRidgeNear(plateBoundaries, { lat: 0, lon: -150 })).toBe(
      false
    )
    expect(boundaryNear(plateBoundaries, { lat: 0, lon: -150 })).toBeNull()
  })
})
