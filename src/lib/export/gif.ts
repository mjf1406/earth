import { GIFEncoder, quantize } from "gifenc"

function nearestPaletteIndex(
  palette: number[][],
  r: number,
  g: number,
  b: number
): number {
  let best = 0
  let bestDist = Number.POSITIVE_INFINITY
  for (let index = 0; index < palette.length; index += 1) {
    const color = palette[index]!
    const dr = r - (color[0] ?? 0)
    const dg = g - (color[1] ?? 0)
    const db = b - (color[2] ?? 0)
    const dist = dr * dr + dg * dg + db * db
    if (dist < bestDist) {
      bestDist = dist
      best = index
    }
  }
  return best
}

function ditherFrame(frame: ImageData, palette: number[][]): Uint8Array {
  const { data, width, height } = frame
  const indexed = new Uint8Array(width * height)
  const errors = new Float32Array(width * height * 3)

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = y * width + x
      const src = pixel * 4
      const err = pixel * 3
      const r = Math.max(
        0,
        Math.min(255, (data[src] ?? 0) + (errors[err] ?? 0))
      )
      const g = Math.max(
        0,
        Math.min(255, (data[src + 1] ?? 0) + (errors[err + 1] ?? 0))
      )
      const b = Math.max(
        0,
        Math.min(255, (data[src + 2] ?? 0) + (errors[err + 2] ?? 0))
      )
      const paletteIndex = nearestPaletteIndex(palette, r, g, b)
      indexed[pixel] = paletteIndex
      const chosen = palette[paletteIndex] ?? [0, 0, 0]
      const er = r - (chosen[0] ?? 0)
      const eg = g - (chosen[1] ?? 0)
      const eb = b - (chosen[2] ?? 0)

      const spread = (dx: number, dy: number, factor: number) => {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return
        const next = (ny * width + nx) * 3
        errors[next] = (errors[next] ?? 0) + er * factor
        errors[next + 1] = (errors[next + 1] ?? 0) + eg * factor
        errors[next + 2] = (errors[next + 2] ?? 0) + eb * factor
      }
      spread(1, 0, 7 / 16)
      spread(-1, 1, 3 / 16)
      spread(0, 1, 5 / 16)
      spread(1, 1, 1 / 16)
    }
  }
  return indexed
}

export function canvasImageData(canvas: HTMLCanvasElement): ImageData {
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not read animation frames.")
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

export function gifPaletteFromImage(frame: ImageData): number[][] {
  return quantize(frame.data, 256, { format: "rgb565" })
}

export function createGifEncoder() {
  return GIFEncoder()
}

export function writeGifFrame(
  gif: ReturnType<typeof GIFEncoder>,
  frame: ImageData,
  palette: number[][],
  delay: number
) {
  gif.writeFrame(ditherFrame(frame, palette), frame.width, frame.height, {
    palette,
    delay,
  })
}

export function finishGif(gif: ReturnType<typeof GIFEncoder>): Blob {
  gif.finish()
  const bytes = gif.bytes()
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return new Blob([copy], { type: "image/gif" })
}
