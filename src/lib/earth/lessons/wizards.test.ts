import { describe, expect, it } from "vite-plus/test"

import {
  CONTINENT_STEPS,
  CONTINENTS_WIZARD_STEP_COUNT,
} from "./continents-wizard"
import { GRID_STEPS, GRID_WIZARD_STEP_COUNT } from "./grid-wizard"
import {
  HEMISPHERE_STEPS,
  HEMISPHERES_WIZARD_STEP_COUNT,
} from "./hemispheres-wizard"
import { OCEAN_STEPS, OCEANS_WIZARD_STEP_COUNT } from "./oceans-wizard"
import { textOf } from "./types"

describe("lesson wizards", () => {
  it("keeps contiguous step ids", () => {
    expect(GRID_STEPS).toHaveLength(GRID_WIZARD_STEP_COUNT)
    expect(HEMISPHERE_STEPS).toHaveLength(HEMISPHERES_WIZARD_STEP_COUNT)
    expect(OCEAN_STEPS).toHaveLength(OCEANS_WIZARD_STEP_COUNT)
    expect(CONTINENT_STEPS).toHaveLength(CONTINENTS_WIZARD_STEP_COUNT)
    expect(GRID_STEPS.map((step) => step.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it("teaches the equator and prime meridian", () => {
    expect(textOf(GRID_STEPS[1]!)).toContain("equator")
    expect(textOf(GRID_STEPS[3]!)).toContain("prime meridian")
    expect(textOf(GRID_STEPS[4]!)).toContain("latitude")
    expect(textOf(GRID_STEPS[5]!)).toContain("longitude")
  })

  it("asks students to find all five oceans and seven continents", () => {
    expect(OCEAN_STEPS.at(-1)?.task).toEqual({
      type: "click-all",
      targets: ["pacific", "atlantic", "indian", "southern", "arctic"],
    })
    expect(CONTINENT_STEPS.at(-1)?.task.type).toBe("click-all")
  })
})
