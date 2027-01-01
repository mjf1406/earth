import { tokensForTheme } from "./export-colors"
import { STILL_LOSSY_QUALITY } from "./types"
import type { StillExportSettings, StillFormat } from "./types"

export const SPACE_BACKGROUND = "#07141f"

export function sceneFillForSettings(settings: StillExportSettings): string {
  return tokensForTheme(settings.theme).backgroundColor
}

export function mimeForStill(format: StillFormat): string {
  if (format === "jpg") return "image/jpeg"
  if (format === "webp") return "image/webp"
  return "image/png"
}

export function stillKeepsAlpha(
  format: StillFormat,
  background: boolean
): boolean {
  return format !== "jpg" && !background
}

export function fillForExport(
  format: StillFormat,
  background: boolean,
  sceneFill = SPACE_BACKGROUND
): string | null {
  if (background) return sceneFill
  if (format === "jpg") return sceneFill
  return null
}

export function canvasToStillBlob(
  canvas: HTMLCanvasElement,
  settings: StillExportSettings
): Promise<Blob> {
  const mime = mimeForStill(settings.format)
  const quality = settings.format === "png" ? undefined : STILL_LOSSY_QUALITY
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not encode the image."))
          return
        }
        resolve(blob)
      },
      mime,
      quality
    )
  })
}

export function prepareExportCanvas(
  source: HTMLCanvasElement,
  settings: StillExportSettings,
  sceneFill = SPACE_BACKGROUND
): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = source.width
  canvas.height = source.height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not prepare the export canvas.")
  const fill = fillForExport(settings.format, settings.background, sceneFill)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(source, 0, 0)
  return canvas
}

export function stillSettingsFromAnimation(settings: {
  format: string
  background: boolean
  width: StillExportSettings["width"]
  theme: StillExportSettings["theme"]
}): StillExportSettings {
  return {
    format: "png",
    background: true,
    width: settings.width,
    theme: settings.theme,
  }
}
