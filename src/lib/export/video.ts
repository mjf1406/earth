import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  WebMOutputFormat,
  canEncodeVideo,
} from "mediabunny"

export async function videoFormatSupported(
  format: "mp4" | "webm",
  width: number,
  height: number
): Promise<boolean> {
  const codec = format === "mp4" ? "avc" : "vp9"
  try {
    return await canEncodeVideo(codec, { width, height })
  } catch {
    return false
  }
}

export async function encodeCanvasVideo(options: {
  canvas: HTMLCanvasElement
  format: "mp4" | "webm"
  fps: number
  frameCount: number
  drawFrame: (index: number) => void | Promise<void>
  onProgress?: (ratio: number) => void
}): Promise<Blob> {
  const { canvas, format, fps, frameCount, drawFrame, onProgress } = options
  const codec = format === "mp4" ? "avc" : "vp9"
  const supported = await videoFormatSupported(
    format,
    canvas.width,
    canvas.height
  )
  if (!supported) {
    throw new Error(
      format === "mp4"
        ? "This browser cannot encode MP4. Try GIF or WEBM."
        : "This browser cannot encode WEBM. Try GIF or MP4."
    )
  }

  const target = new BufferTarget()
  const output = new Output({
    format:
      format === "mp4"
        ? new Mp4OutputFormat({ fastStart: "in-memory" })
        : new WebMOutputFormat(),
    target,
  })
  const source = new CanvasSource(canvas, {
    codec,
    quality: new Quality("high"),
  })
  output.addVideoTrack(source, { frameRate: fps })
  await output.start()

  for (let index = 0; index < frameCount; index += 1) {
    await drawFrame(index)
    await source.add(index / fps, 1 / fps)
    onProgress?.((index + 1) / frameCount)
  }

  source.close()
  await output.finalize()
  if (!target.buffer) throw new Error("Could not encode the video.")
  return new Blob([target.buffer], {
    type: format === "mp4" ? "video/mp4" : "video/webm",
  })
}
