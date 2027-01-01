import { describe, expect, it } from "vite-plus/test"

import {
  EXAGGERATED_POLAR_SCALE,
  FLATTENING,
  polarScale,
  sphereSilhouetteRadius,
  TRUE_POLAR_SCALE,
} from "./real-earth"

describe("real Earth shape", () => {
  it("uses the WGS 84 flattening", () => {
    expect(FLATTENING).toBeCloseTo(1 / 298.257223563, 12)
    expect(TRUE_POLAR_SCALE).toBeCloseTo(0.996647, 6)
    expect(polarScale("sphere")).toBe(1)
    expect(polarScale("true")).toBe(TRUE_POLAR_SCALE)
    expect(polarScale("exaggerated")).toBe(EXAGGERATED_POLAR_SCALE)
    expect(EXAGGERATED_POLAR_SCALE).toBeLessThan(TRUE_POLAR_SCALE)
  })

  it("sizes the outline to the sphere silhouette", () => {
    const distance = 2.55
    const radius = sphereSilhouetteRadius(distance)
    const tangent = Math.asin(1 / distance)
    expect(Math.atan(radius / distance)).toBeCloseTo(tangent, 10)
    expect(radius).toBeGreaterThan(1)
  })
})
