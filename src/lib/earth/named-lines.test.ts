import { describe, expect, it } from "vite-plus/test"

import { NAMED_LINE_FOCUS } from "./named-lines"

describe("named line focus", () => {
  it("looks at the prime meridian instead of east of it", () => {
    expect(NAMED_LINE_FOCUS["prime-meridian"].lon).toBe(0)
  })

  it("centers the equator and tropics on their own latitudes", () => {
    expect(NAMED_LINE_FOCUS.equator.lat).toBe(0)
    expect(NAMED_LINE_FOCUS["tropic-of-cancer"].lat).toBeCloseTo(23.44)
    expect(NAMED_LINE_FOCUS["tropic-of-capricorn"].lat).toBeCloseTo(-23.44)
  })

  it("looks near the Pacific date-line path", () => {
    expect(NAMED_LINE_FOCUS["international-date-line"].lon).toBeGreaterThan(
      -180
    )
    expect(NAMED_LINE_FOCUS["international-date-line"].lon).toBeLessThan(-150)
  })
})
