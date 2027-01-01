import {
  generateCoordinateHunt,
  type CoordinateHuntSheet,
  type HuntData,
  type HuntMode,
} from "@/lib/teachers/coordinate-hunt"
import {
  generateDigThrough,
  type DigThroughSheet,
} from "@/lib/teachers/dig-through-the-earth"
import {
  generateVoyageLog,
  type VoyageLogSheet,
} from "@/lib/teachers/voyage-log"

import type {
  WorksheetPuzzleSheet,
  WorksheetPuzzleWorkerRequest,
  WorksheetPuzzleWorkerResponse,
} from "./worksheet-puzzle-protocol"

type Pending = {
  resolve: (sheet: WorksheetPuzzleSheet) => void
  reject: (error: Error) => void
}

export function createWorksheetPuzzleGenerator() {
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
      new URL("./worksheet-puzzle.worker.ts", import.meta.url),
      { type: "module" }
    )
    worker.onmessage = (event: MessageEvent<WorksheetPuzzleWorkerResponse>) => {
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
      failAll(new Error("Could not build a worksheet puzzle."))
    }
    if (data) {
      worker.postMessage({
        type: "data",
        data,
      } satisfies WorksheetPuzzleWorkerRequest)
    }
    return worker
  }

  const generate = async (
    request: Extract<WorksheetPuzzleWorkerRequest, { type: "generate" }>
  ): Promise<WorksheetPuzzleSheet> => {
    if (!data) {
      throw new Error("Earth data is not ready.")
    }
    const id = nextId
    nextId += 1
    const active = ensureWorker()
    if (active) {
      return new Promise<WorksheetPuzzleSheet>((resolve, reject) => {
        pending.set(id, { resolve, reject })
        active.postMessage({
          ...request,
          id,
        } satisfies WorksheetPuzzleWorkerRequest)
      })
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 0)
    })
    if (request.kind === "hunt") {
      return generateCoordinateHunt(request.seed, request.mode, data)
    }
    if (request.kind === "voyage") {
      return generateVoyageLog(request.seed, data)
    }
    return generateDigThrough(request.seed, data)
  }

  return {
    setData(next: HuntData) {
      data = next
      const active = ensureWorker()
      active?.postMessage({
        type: "data",
        data: next,
      } satisfies WorksheetPuzzleWorkerRequest)
    },
    generateHunt(seed: number, mode: HuntMode): Promise<CoordinateHuntSheet> {
      return generate({
        type: "generate",
        id: 0,
        kind: "hunt",
        seed,
        mode,
      }) as Promise<CoordinateHuntSheet>
    },
    generateVoyage(seed: number): Promise<VoyageLogSheet> {
      return generate({
        type: "generate",
        id: 0,
        kind: "voyage",
        seed,
      }) as Promise<VoyageLogSheet>
    },
    generateDig(seed: number): Promise<DigThroughSheet> {
      return generate({
        type: "generate",
        id: 0,
        kind: "dig",
        seed,
      }) as Promise<DigThroughSheet>
    },
    dispose() {
      failAll(new Error("The worksheet puzzle generator stopped."))
      worker?.terminate()
      worker = null
      data = null
    },
  }
}
