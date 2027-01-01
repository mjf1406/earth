/// <reference lib="webworker" />

import {
  generateCoordinateHunt,
  type HuntData,
} from "@/lib/teachers/coordinate-hunt"

import type {
  CoordinateHuntWorkerRequest,
  CoordinateHuntWorkerResponse,
} from "./coordinate-hunt-protocol"

const worker = self as unknown as DedicatedWorkerGlobalScope

let data: HuntData | null = null

function post(message: CoordinateHuntWorkerResponse) {
  worker.postMessage(message)
}

worker.onmessage = (event: MessageEvent<CoordinateHuntWorkerRequest>) => {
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
    post({
      type: "sheet",
      id: message.id,
      sheet: generateCoordinateHunt(message.seed, message.mode, data),
    })
  } catch (error) {
    post({
      type: "error",
      id: message.type === "data" ? 0 : message.id,
      message:
        error instanceof Error
          ? error.message
          : "Could not build a coordinate hunt sheet.",
    })
  }
}
