import type { AnimationExportSettings, ExportCatalogItem } from "./types"

export type ExportCapture = {
  frameIndex: number
  frameCount: number
  fps: number
  speed: number
}

export function animationDurationSec(
  item: ExportCatalogItem,
  speed: number
): number {
  const base = item.animation?.durationSec ?? 6
  const safeSpeed = speed > 0 ? speed : 1
  return base / safeSpeed
}

export function animationFrameCount(
  item: ExportCatalogItem,
  settings: Pick<AnimationExportSettings, "fps" | "speed">
): number {
  return Math.max(
    2,
    Math.round(animationDurationSec(item, settings.speed) * settings.fps)
  )
}

export function captureProgress(capture: ExportCapture): number {
  if (capture.frameCount <= 0) return 0
  return capture.frameIndex / capture.frameCount
}

export function animationTime(frameIndex: number, frameCount: number): number {
  if (frameCount <= 1) return 0
  return frameIndex / (frameCount - 1)
}
