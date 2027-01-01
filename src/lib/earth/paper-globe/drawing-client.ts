import type { NamedLineId } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"

import {
  buildPaperGlobeDrawing,
  withPaperGlobeMarkers,
  type PaperGlobeDrawing,
  type PaperGlobeGeometry,
} from "./drawing"
import type {
  PaperGlobeWorkerRequest,
  PaperGlobeWorkerResponse,
} from "./drawing-protocol"
import type { PageSize } from "./page-size"
import type { SolidId } from "./solids"

export type PaperGlobeBuildRequest = {
  solidId: SolidId
  page: PageSize
  lineIds: NamedLineId[]
}

type Pending = {
  resolve: (drawing: PaperGlobeDrawing) => void
  reject: (error: Error) => void
}

export function createPaperGlobeDrawer() {
  let worker: Worker | null = null
  let land: LandPolygon[] | null = null
  let lakes: LandPolygon[] | null = null
  let geometry: PaperGlobeGeometry | null = null
  let nextId = 1
  const pending = new Map<number, Pending>()

  const failAll = (error: Error) => {
    for (const job of pending.values()) job.reject(error)
    pending.clear()
  }

  const ensureWorker = () => {
    if (worker || typeof Worker === "undefined") return worker
    worker = new Worker(new URL("./paper-globe.worker.ts", import.meta.url), {
      type: "module",
    })
    worker.onmessage = (event: MessageEvent<PaperGlobeWorkerResponse>) => {
      const message = event.data
      if (message.type === "landed") return
      const job = pending.get(message.id)
      if (!job) return
      pending.delete(message.id)
      if (message.type === "error") {
        job.reject(new Error(message.message))
        return
      }
      if (message.type === "drawing") {
        geometry = message.geometry
        job.resolve(message.drawing)
        return
      }
      if (!geometry) {
        job.reject(new Error("The worksheet is not ready."))
        return
      }
      job.resolve({
        ...geometry,
        markers: message.markers,
        answerMarkers: message.answerMarkers,
      })
    }
    worker.onerror = () => {
      failAll(new Error("Could not draw the globe."))
    }
    if (land && lakes) {
      worker.postMessage({
        type: "land",
        land,
        lakes,
      } satisfies PaperGlobeWorkerRequest)
    }
    return worker
  }

  const request = (message: PaperGlobeWorkerRequest, id: number) => {
    const active = ensureWorker()
    if (!active) return null
    return new Promise<PaperGlobeDrawing>((resolve, reject) => {
      pending.set(id, { resolve, reject })
      active.postMessage(message)
    })
  }

  return {
    setLand(nextLand: LandPolygon[], nextLakes: LandPolygon[]) {
      land = nextLand
      lakes = nextLakes
      geometry = null
      const active = ensureWorker()
      active?.postMessage({
        type: "land",
        land: nextLand,
        lakes: nextLakes,
      } satisfies PaperGlobeWorkerRequest)
    },
    async build(input: PaperGlobeBuildRequest): Promise<PaperGlobeDrawing> {
      if (!land || !lakes) {
        throw new Error("Earth data is not ready.")
      }
      const id = nextId
      nextId += 1
      const remote = request(
        {
          type: "build",
          id,
          solidId: input.solidId,
          page: input.page,
          lineIds: input.lineIds,
        },
        id
      )
      if (remote) return remote
      const drawing = buildPaperGlobeDrawing(
        input.solidId,
        input.page,
        land,
        lakes,
        input.lineIds
      )
      geometry = drawing
      return drawing
    },
    async setLines(lineIds: NamedLineId[]): Promise<PaperGlobeDrawing> {
      if (!geometry) {
        throw new Error("The worksheet is not ready.")
      }
      const id = nextId
      nextId += 1
      const remote = request({ type: "markers", id, lineIds }, id)
      if (remote) return remote
      return withPaperGlobeMarkers(geometry, lineIds)
    },
    dispose() {
      failAll(new Error("The worksheet drawer stopped."))
      worker?.terminate()
      worker = null
      geometry = null
    },
  }
}
