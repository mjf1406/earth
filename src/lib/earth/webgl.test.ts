import { describe, expect, it } from "vite-plus/test"

import { canCreateWebGL, createWebGLRenderer } from "./webgl"

describe("webgl helpers", () => {
  it("reports WebGL as unavailable without a document", () => {
    expect(canCreateWebGL()).toBe(false)
    expect(createWebGLRenderer({ antialias: true })).toBeNull()
  })
})
