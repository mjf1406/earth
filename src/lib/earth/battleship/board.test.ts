import { describe, expect, it } from "vite-plus/test"

import { PAGE_PRESETS } from "@/lib/teachers/page-size"

import {
  crossingCount,
  FLEET_CROSSINGS,
  gridLats,
  gridLons,
  layoutBattleship,
  layoutFitsPage,
  piecesFitPage,
  SHIP_LENGTHS,
} from "./board"

describe("coordinate battleship board", () => {
  it("counts crossings on the 30° and 15° grids", () => {
    expect(gridLats(30)).toEqual([-60, -30, 0, 30, 60])
    expect(gridLons(30)).toHaveLength(12)
    expect(gridLons(30)).not.toContain(180)
    expect(crossingCount(30)).toBe(60)
    expect(crossingCount(15)).toBe(216)
    expect(FLEET_CROSSINGS).toBe(12)
    expect(SHIP_LENGTHS).toEqual([2, 3, 3, 4])
  })

  it("sizes ships to the printed grid and keeps maps inside the margins", () => {
    for (const preset of Object.values(PAGE_PRESETS)) {
      for (const step of [30, 15] as const) {
        const layout = layoutBattleship(preset, step)
        expect(layoutFitsPage(layout)).toBe(true)
        expect(piecesFitPage(layout)).toBe(true)
        expect(layout.gridStepMm).toBeGreaterThan(step === 30 ? 8 : 4)
        for (const [index, length] of SHIP_LENGTHS.entries()) {
          expect(layout.shipWidthsMm[index]).toBeCloseTo(
            (length - 1) * layout.gridStepMm + layout.shipHeightMm
          )
        }
      }
    }
  })
})
