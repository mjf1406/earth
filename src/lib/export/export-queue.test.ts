import { describe, expect, it } from "vite-plus/test"

import { catalogItemById } from "./catalog"
import { defaultAnimationExportSettings } from "./export-colors"
import {
  createAnimationExportJob,
  enqueueAnimationJob,
  jobForCatalogItem,
  nextQueuedJob,
  patchAnimationJob,
} from "./export-queue"
import { sceneStateFromItem } from "./scene-state"

function item(id: string) {
  const found = catalogItemById(id)
  if (!found) throw new Error(`Missing catalog item ${id}`)
  return found
}

describe("animation export queue", () => {
  it("runs jobs in enqueue order", () => {
    const first = createAnimationExportJob({
      id: "job-1",
      item: item("lines-spin"),
      state: sceneStateFromItem(item("lines-spin")),
      settings: defaultAnimationExportSettings(),
    })
    const second = createAnimationExportJob({
      id: "job-2",
      item: item("grid-build"),
      state: sceneStateFromItem(item("grid-build")),
      settings: defaultAnimationExportSettings(),
    })
    const jobs = enqueueAnimationJob(enqueueAnimationJob([], first), second)
    expect(nextQueuedJob(jobs)?.id).toBe("job-1")
    const running = patchAnimationJob(jobs, "job-1", { status: "encoding" })
    expect(jobForCatalogItem(running, "lines-spin")?.status).toBe("encoding")
    expect(nextQueuedJob(running)?.id).toBe("job-2")
  })
})
