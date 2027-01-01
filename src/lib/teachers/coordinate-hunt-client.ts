import {
  generateCoordinateHunt,
  type CoordinateHuntSheet,
  type HuntData,
  type HuntMode,
} from "@/lib/teachers/coordinate-hunt"

import type {
  CoordinateHuntWorkerRequest,
  CoordinateHuntWorkerResponse,
} from "./coordinate-hunt-protocol"

type Pending = {
  resolve: (sheet: CoordinateHuntSheet) => void
  reject: (error: Error) => void
}

export function createCoordinateHuntGenerator() {
  let worker: Worker | null = null
  let data: HuntData | null = null
  let nextId = 1
  const pending = new Map<number, Pending>()

  const failAll = (error: Error) => {
    for (const job of pending.values()) job.reject(error)
    pending.clear()
  }

  const ensureWorker = () => {
    if (worker || typeof Worker === "undefined") return worker
    worker = new Worker(
      new URL("./coordinate-hunt.worker.ts", import.meta.url),
      { type: "module" }
    )
    worker.onmessage = (event: MessageEvent<CoordinateHuntWorkerResponse>) => {
      const message = event.data
      if (message.type === "ready") return
      const job = pending.get(message.id)
      if (!job) return
      pending.delete(message.id)
      if (message.type === "error") {
        job.reject(new Error(message.message))
        return
      }
      job.resolve(message.sheet)
    }
    worker.onerror = () => {
      failAll(new Error("Could not build a coordinate hunt sheet."))
    }
    if (data) {
      worker.postMessage({
        type: "data",
        data,
      } satisfies CoordinateHuntWorkerRequest)
    }
    return worker
  }

  return {
    setData(next: HuntData) {
      data = next
      const active = ensureWorker()
      active?.postMessage({
        type: "data",
        data: next,
      } satisfies CoordinateHuntWorkerRequest)
    },
    async generate(seed: number, mode: HuntMode): Promise<CoordinateHuntSheet> {
      if (!data) {
        throw new Error("Earth data is not ready.")
      }
      const id = nextId
      nextId += 1
      const active = ensureWorker()
      if (active) {
        return new Promise<CoordinateHuntSheet>((resolve, reject) => {
          pending.set(id, { resolve, reject })
          active.postMessage({
            type: "generate",
            id,
            seed,
            mode,
          } satisfies CoordinateHuntWorkerRequest)
        })
      }
      await new Promise((resolve) => {
        setTimeout(resolve, 0)
      })
      return generateCoordinateHunt(seed, mode, data)
    },
    dispose() {
      failAll(new Error("The coordinate hunt generator stopped."))
      worker?.terminate()
      worker = null
      data = null
    },
  }
}
