import { describe, expect, it } from "vite-plus/test"

import { lessonStepFromSearch, parseLessonRouteSearch } from "./url-search"

describe("lesson URL search", () => {
  it("omits step 1 and invalid steps", () => {
    expect(parseLessonRouteSearch({}, 8)).toEqual({})
    expect(parseLessonRouteSearch({ step: 1 }, 8)).toEqual({})
    expect(parseLessonRouteSearch({ step: 99 }, 8)).toEqual({})
  })

  it("keeps a valid later step", () => {
    expect(parseLessonRouteSearch({ step: "4" }, 8)).toEqual({ step: 4 })
    expect(lessonStepFromSearch({ step: 4 })).toBe(4)
    expect(lessonStepFromSearch({})).toBe(1)
  })
})
