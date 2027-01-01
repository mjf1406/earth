/// <reference types="node" />
import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vite-plus/test"

import {
  SEAFLOOR_AGE_HEIGHT,
  SEAFLOOR_AGE_WIDTH,
  seafloorAgeAt,
} from "./seafloor-age"

const grid = new Uint8Array(
  readFileSync(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../../../public/data/seafloor-age.bin"
    )
  )
)

describe("seafloor age", () => {
  it("stores a 720 by 360 classroom grid", () => {
    expect(grid.length).toBe(SEAFLOOR_AGE_WIDTH * SEAFLOOR_AGE_HEIGHT)
  })

  it("is young at the Mid-Atlantic Ridge and older toward the coasts", () => {
    const ridge = seafloorAgeAt(grid, 0, -25)
    const west = seafloorAgeAt(grid, 0, -40)
    const east = seafloorAgeAt(grid, 0, -10)
    expect(ridge).not.toBeNull()
    expect(west).not.toBeNull()
    expect(east).not.toBeNull()
    expect(ridge!).toBeLessThan(20)
    expect(west!).toBeGreaterThan(ridge!)
    expect(east!).toBeGreaterThan(ridge!)
  })

  it("has no ocean-floor age on land", () => {
    expect(seafloorAgeAt(grid, 40, -100)).toBeNull()
    expect(seafloorAgeAt(grid, 0, 20)).toBeNull()
  })
})
