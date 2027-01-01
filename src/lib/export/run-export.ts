import { animationFrameCount, animationTime } from "./capture-clock"
import { downloadBlob, slugFilename } from "./download"
import { drawScene } from "./draw-scene"
import { tokensForTheme } from "./export-colors"
import {
  canvasImageData,
  createGifEncoder,
  finishGif,
  gifPaletteFromImage,
  writeGifFrame,
} from "./gif"
import {
  canvasToStillBlob,
  fillForExport,
  prepareExportCanvas,
  stillSettingsFromAnimation,
} from "./raster"
import { sceneStateAtTime, type SceneState } from "./scene-state"
import {
  EXPORT_STAGE_HEIGHT,
  EXPORT_STAGE_WIDTH,
  type AnimationExportSettings,
  type AnimationFormat,
  type ExportCatalogItem,
  type ExportData,
  type StillExportSettings,
} from "./types"
import { encodeCanvasVideo } from "./video"
import { zipFiles } from "./zip"

export { EXPORT_STAGE_HEIGHT, EXPORT_STAGE_WIDTH }

export type AnimationExportProgressHandler = (ratio: number) => void
export type AnimationExportDetail = {
  phase: "capturing" | "encoding"
  completed: number
  total: number
  ratio: number
}
export type AnimationExportDetailHandler = (
  detail: AnimationExportDetail
) => void

export function stillFilename(
  item: ExportCatalogItem,
  settings: StillExportSettings
): string {
  return `${slugFilename(item.title)}.${settings.format === "jpg" ? "jpg" : settings.format}`
}

export function animationFilename(
  item: ExportCatalogItem,
  format: AnimationFormat
): string {
  return `${slugFilename(item.title)}.${format}`
}

function exportHeight(width: number): number {
  return Math.round((width * 9) / 16)
}

export function renderStillCanvas(
  item: ExportCatalogItem,
  state: SceneState,
  settings: StillExportSettings,
  data: ExportData
): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = settings.width
  canvas.height = exportHeight(settings.width)
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Could not prepare the export canvas.")
  const fill = tokensForTheme(settings.theme).backgroundColor
  const background =
    fillForExport(settings.format, settings.background, fill) != null
  drawScene(context, {
    state: sceneStateAtTime(item, state, 0),
    time: 0,
    theme: settings.theme,
    width: canvas.width,
    height: canvas.height,
    background,
    data,
    item,
  })
  return prepareExportCanvas(canvas, settings, fill)
}

export async function exportStill(
  item: ExportCatalogItem,
  state: SceneState,
  settings: StillExportSettings,
  data: ExportData
): Promise<Blob> {
  const canvas = renderStillCanvas(item, state, settings, data)
  return canvasToStillBlob(canvas, settings)
}

export async function copyStill(
  item: ExportCatalogItem,
  state: SceneState,
  settings: StillExportSettings,
  data: ExportData
): Promise<void> {
  const blob = await exportStill(
    item,
    state,
    { ...settings, format: "png" },
    data
  )
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
}

export async function downloadStill(
  item: ExportCatalogItem,
  state: SceneState,
  settings: StillExportSettings,
  data: ExportData
): Promise<void> {
  const blob = await exportStill(item, state, settings, data)
  downloadBlob(blob, stillFilename(item, settings))
}

function drawAnimationFrame(
  canvas: HTMLCanvasElement,
  item: ExportCatalogItem,
  state: SceneState,
  settings: AnimationExportSettings,
  data: ExportData,
  frameIndex: number,
  frameCount: number
) {
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Could not prepare the animation canvas.")
  const time = animationTime(frameIndex, frameCount)
  drawScene(context, {
    state: sceneStateAtTime(item, state, time),
    time,
    theme: settings.theme,
    width: canvas.width,
    height: canvas.height,
    background: true,
    data,
    item,
  })
}

export async function exportAnimation(
  item: ExportCatalogItem,
  state: SceneState,
  settings: AnimationExportSettings,
  data: ExportData,
  onProgress?: AnimationExportProgressHandler,
  onDetail?: AnimationExportDetailHandler
): Promise<Blob> {
  const frameCount = animationFrameCount(item, settings)
  const canvas = document.createElement("canvas")
  canvas.width = settings.width
  canvas.height = exportHeight(settings.width)

  const report = (phase: AnimationExportDetail["phase"], completed: number) => {
    const inner = completed / frameCount
    const ratio = phase === "capturing" ? inner * 0.85 : 0.85 + inner * 0.15
    onProgress?.(ratio)
    onDetail?.({ phase, completed, total: frameCount, ratio })
  }

  if (settings.format === "gif") {
    drawAnimationFrame(canvas, item, state, settings, data, 0, frameCount)
    const palette = gifPaletteFromImage(canvasImageData(canvas))
    const gif = createGifEncoder()
    const delay = Math.max(20, Math.round(1000 / settings.fps))
    for (let index = 0; index < frameCount; index += 1) {
      drawAnimationFrame(canvas, item, state, settings, data, index, frameCount)
      writeGifFrame(gif, canvasImageData(canvas), palette, delay)
      report("encoding", index + 1)
    }
    return finishGif(gif)
  }

  return encodeCanvasVideo({
    canvas,
    format: settings.format,
    fps: settings.fps,
    frameCount,
    drawFrame: (index) => {
      drawAnimationFrame(canvas, item, state, settings, data, index, frameCount)
    },
    onProgress: (ratio) => {
      report("encoding", Math.round(ratio * frameCount))
    },
  })
}

export async function downloadAnimation(
  item: ExportCatalogItem,
  state: SceneState,
  settings: AnimationExportSettings,
  data: ExportData,
  onProgress?: AnimationExportProgressHandler,
  onDetail?: AnimationExportDetailHandler
): Promise<void> {
  const blob = await exportAnimation(
    item,
    state,
    settings,
    data,
    onProgress,
    onDetail
  )
  downloadBlob(blob, animationFilename(item, settings.format))
}

export async function downloadStillZip(
  files: Array<{ name: string; data: Uint8Array }>
): Promise<void> {
  downloadBlob(zipFiles(files), "earthy-diagrams.zip")
}

export { stillSettingsFromAnimation }
