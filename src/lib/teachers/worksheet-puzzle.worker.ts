/// <reference lib="webworker" />

import {
  generateCoordinateHunt,
  type HuntData,
} from "@/lib/teachers/coordinate-hunt"
import { generateDigThrough } from "@/lib/teachers/dig-through-the-earth"
import { generateVoyageLog } from "@/lib/teachers/voyage-log"

import type {
  WorksheetPuzzleWorkerRequest,
  WorksheetPuzzleWorkerResponse,
} from "./worksheet-puzzle-protocol"

const worker = self as unknown as DedicatedWorkerGlobalScope

let data: HuntData | null = null

function post(message: WorksheetPuzzleWorkerResponse) {
  worker.postMessage(message)
}

worker.onmessage = (event: MessageEvent<WorksheetPuzzleWorkerRequest>) => {
  const message = event.data
  try {
    if (message.type === "data") {
      data = message.data
      post({ type: "ready" })
      return
    }
    if (!data) {
      post({
        type: "error",
        id: message.id,
        message: "Earth data is not ready.",
      })
      return
    }
    const sheet =
      message.kind === "hunt"
        ? generateCoordinateHunt(message.seed, message.mode, data)
        : message.kind === "voyage"
          ? generateVoyageLog(message.seed, data)
          : generateDigThrough(message.seed, data)
    post({
      type: "sheet",
      id: message.id,
      sheet,
    })
  } catch (error) {
    post({
      type: "error",
      id: message.type === "data" ? 0 : message.id,
      message:
        error instanceof Error
          ? error.message
          : "Could not build a worksheet puzzle.",
    })
  }
}
