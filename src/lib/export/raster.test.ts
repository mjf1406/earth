import { describe, expect, it } from "vite-plus/test"

import { animationFrameCount } from "./capture-clock"
import { catalogItemById } from "./catalog"
import { slugFilename } from "./download"
import { fillForExport, mimeForStill, stillKeepsAlpha } from "./raster"
import { STILL_LOSSY_QUALITY } from "./types"

describe("still export helpers", () => {
  it("maps formats to MIME types", () => {
    expect(mimeForStill("png")).toBe("image/png")
    expect(mimeForStill("jpg")).toBe("image/jpeg")
    expect(mimeForStill("webp")).toBe("image/webp")
  })

  it("keeps transparency only for PNG and WEBP without a background", () => {
    expect(stillKeepsAlpha("png", false)).toBe(true)
    expect(stillKeepsAlpha("webp", false)).toBe(true)
    expect(stillKeepsAlpha("jpg", false)).toBe(false)
    expect(stillKeepsAlpha("png", true)).toBe(false)
  })

  it("uses the theme fill for JPG with background off", () => {
    expect(fillForExport("jpg", false, "#07141f")).toBe("#07141f")
    expect(fillForExport("png", false)).toBeNull()
    expect(fillForExport("png", true, "#07141f")).toBe("#07141f")
  })

  it("makes download-safe filenames", () => {
    expect(slugFilename("The equator")).toBe("the-equator")
  })

  it("uses high lossy still quality", () => {
    expect(STILL_LOSSY_QUALITY).toBe(0.95)
  })
})

describe("animation capture clock", () => {
  it("covers the clip at 1x", () => {
    const item = catalogItemById("lines-spin")
    expect(item).toBeDefined()
    expect(animationFrameCount(item!, { fps: 24, speed: 1 })).toBe(192)
  })

  it("lengthens the clip at half speed", () => {
    const item = catalogItemById("lines-spin")
    expect(animationFrameCount(item!, { fps: 24, speed: 0.5 })).toBe(384)
  })

  it("doubles the frame count at 60 fps", () => {
    const item = catalogItemById("lines-spin")
    expect(animationFrameCount(item!, { fps: 60, speed: 1 })).toBe(480)
  })
})
