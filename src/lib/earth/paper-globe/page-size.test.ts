import { describe, expect, it } from "vite-plus/test"

import {
  customPageError,
  defaultPagePreset,
  inchesToMm,
  PAGE_PRESETS,
  scaleBar,
} from "./page-size"

describe("page size", () => {
  it("uses Letter for imperial and A4 for metric", () => {
    expect(defaultPagePreset("imperial")).toBe("letter")
    expect(defaultPagePreset("metric")).toBe("a4")
  })

  it("prints presets in landscape", () => {
    expect(PAGE_PRESETS.letter.widthMm).toBeGreaterThan(
      PAGE_PRESETS.letter.heightMm
    )
    expect(PAGE_PRESETS.a4.widthMm).toBe(297)
    expect(PAGE_PRESETS.a3.heightMm).toBe(297)
  })

  it("converts inches and rejects custom sizes outside the limits", () => {
    expect(inchesToMm(1)).toBeCloseTo(25.4)
    expect(customPageError(210, 297)).toBeNull()
    expect(customPageError(100, 200)).toMatch(/short side/)
    expect(customPageError(200, 1300)).toMatch(/long side/)
    expect(customPageError(Number.NaN, 200)).toMatch(/width and height/)
  })

  it("uses a 50 mm scale bar for metric and a 2 in bar for imperial", () => {
    expect(scaleBar("metric")).toEqual({ lengthMm: 50, label: "50 mm" })
    expect(scaleBar("imperial")).toEqual({
      lengthMm: inchesToMm(2),
      label: "2 in",
    })
    expect(scaleBar("imperial").lengthMm).toBeCloseTo(50.8)
  })
})
