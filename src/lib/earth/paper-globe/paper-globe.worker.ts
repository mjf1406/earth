/// <reference lib="webworker" />

import type { LandPolygon } from "@/lib/earth/land"

import {
  buildPaperGlobeGeometry,
  withPaperGlobeMarkers,
  type PaperGlobeGeometry,
} from "./drawing"
import type {
  PaperGlobeWorkerRequest,
  PaperGlobeWorkerResponse,
} from "./drawing-protocol"

const worker = self as unknown as DedicatedWorkerGlobalScope

let land: LandPolygon[] | null = null
let lakes: LandPolygon[] | null = null
let geometry: PaperGlobeGeometry | null = null

function post(message: PaperGlobeWorkerResponse) {
  worker.postMessage(message)
}

worker.onmessage = (event: MessageEvent<PaperGlobeWorkerRequest>) => {
  const message = event.data
  try {
    if (message.type === "land") {
      land = message.land
      lakes = message.lakes
      geometry = null
      post({ type: "landed" })
      return
    }
    if (!land || !lakes) {
      post({
        type: "error",
        id: message.id,
        message: "Earth data is not ready.",
      })
      return
    }
    if (message.type === "build") {
      geometry = buildPaperGlobeGeometry(
        message.solidId,
        message.page,
        land,
        lakes
      )
      post({
        type: "drawing",
        id: message.id,
        geometry,
        drawing: withPaperGlobeMarkers(geometry, message.lineIds),
      })
      return
    }
    if (!geometry) {
      post({
        type: "error",
        id: message.id,
        message: "The worksheet is not ready.",
      })
      return
    }
    const drawing = withPaperGlobeMarkers(geometry, message.lineIds)
    post({
      type: "markers",
      id: message.id,
      markers: drawing.markers,
      answerMarkers: drawing.answerMarkers,
    })
  } catch (error) {
    post({
      type: "error",
      id: message.type === "land" ? 0 : message.id,
      message:
        error instanceof Error ? error.message : "Could not draw the globe.",
    })
  }
}
