import { fetchCountries } from "@/lib/earth/countries"
import { fetchLakes, fetchLand } from "@/lib/earth/land"

import { EXPORT_CATALOG } from "./catalog"
import type { ExportData } from "./types"

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Could not load Earth."))
    image.src = src
  })
}

let dataPromise: Promise<ExportData> | null = null

export async function loadExportData(): Promise<ExportData> {
  if (!dataPromise) {
    dataPromise = (async () => {
      const [land, lakes, countries] = await Promise.all([
        fetchLand(),
        fetchLakes().catch(() => []),
        fetchCountries(),
      ])
      const images: Record<string, CanvasImageSource> = {}
      const sources = [
        ...new Set(
          EXPORT_CATALOG.map((item) => item.artSrc).filter(
            (src): src is string => Boolean(src)
          )
        ),
      ]
      await Promise.all(
        sources.map(async (src) => {
          try {
            images[src] = await loadImage(src)
          } catch {
            /* photo cards still render a title if an image fails */
          }
        })
      )
      return { land, lakes, countries, images }
    })().catch((error: unknown) => {
      dataPromise = null
      throw error
    })
  }
  return dataPromise
}
