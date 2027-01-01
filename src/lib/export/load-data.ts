import { fetchCountries } from "@/lib/earth/countries"
import {
  GLOSSARY_DIAGRAMS,
  type GlossaryDiagramWord,
} from "@/lib/earth/glossary-diagrams"
import { fetchLakes, fetchLand } from "@/lib/earth/land"

import { EXPORT_CATALOG, glossaryDiagramImageKey } from "./catalog"
import { tokensForTheme } from "./export-colors"
import type { ExportData, ExportTheme } from "./types"

const GLOSSARY_DIAGRAM_RASTER_WIDTH = 1920
const GLOSSARY_DIAGRAM_RASTER_HEIGHT = 992

function loadImage(src: string, label = "Earth"): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${label}.`))
    image.src = src
  })
}

function themedGlossarySvg(svg: string, color: string): string {
  const withColor = svg.replaceAll("currentColor", color)
  if (/\swidth=/.test(withColor)) return withColor
  return withColor.replace(
    "<svg ",
    `<svg width="${GLOSSARY_DIAGRAM_RASTER_WIDTH}" height="${GLOSSARY_DIAGRAM_RASTER_HEIGHT}" `
  )
}

async function loadGlossaryDiagram(
  svg: string,
  theme: ExportTheme
): Promise<HTMLImageElement> {
  const markup = themedGlossarySvg(svg, tokensForTheme(theme).fontColor)
  const url = URL.createObjectURL(
    new Blob([markup], { type: "image/svg+xml;charset=utf-8" })
  )
  try {
    return await loadImage(url, "glossary diagram")
  } finally {
    URL.revokeObjectURL(url)
  }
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
      const themes: ExportTheme[] = ["light", "dark"]
      await Promise.all(
        (Object.keys(GLOSSARY_DIAGRAMS) as GlossaryDiagramWord[]).flatMap(
          (word) =>
            themes.map(async (theme) => {
              try {
                images[glossaryDiagramImageKey(word, theme)] =
                  await loadGlossaryDiagram(GLOSSARY_DIAGRAMS[word], theme)
              } catch {
                /* diagram cards still render a title if an image fails */
              }
            })
        )
      )
      return { land, lakes, countries, images }
    })().catch((error: unknown) => {
      dataPromise = null
      throw error
    })
  }
  return dataPromise
}
