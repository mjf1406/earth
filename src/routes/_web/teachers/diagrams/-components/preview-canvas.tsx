import { useEffect, useRef } from "react"

import { drawScene } from "@/lib/export/draw-scene"
import { sceneStateAtTime, type SceneState } from "@/lib/export/scene-state"
import type {
  ExportCatalogItem,
  ExportData,
  ExportTheme,
} from "@/lib/export/types"
import { EXPORT_STAGE_HEIGHT, EXPORT_STAGE_WIDTH } from "@/lib/export/types"

export function PreviewCanvas({
  item,
  state,
  data,
  theme,
  background,
  time = 0,
  interactive = false,
  onStateChange,
}: {
  item: ExportCatalogItem
  state: SceneState
  data: ExportData
  theme: ExportTheme
  background: boolean
  time?: number
  interactive?: boolean
  onStateChange?: (state: SceneState) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dragRef = useRef<{
    x: number
    y: number
    lon: number
    lat: number
  } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext("2d")
    if (!context) return
    const animated = sceneStateAtTime(item, state, time)
    drawScene(context, {
      state: animated,
      time,
      theme,
      width: EXPORT_STAGE_WIDTH,
      height: EXPORT_STAGE_HEIGHT,
      background,
      data,
      item,
    })
  }, [background, data, item, state, theme, time])

  return (
    <canvas
      ref={canvasRef}
      width={EXPORT_STAGE_WIDTH}
      height={EXPORT_STAGE_HEIGHT}
      className="h-full w-full"
      aria-label={item.title}
      onPointerDown={(event) => {
        if (!interactive || state.view !== "globe") return
        dragRef.current = {
          x: event.clientX,
          y: event.clientY,
          lon: state.lon,
          lat: state.lat,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current
        if (!drag || !onStateChange) return
        const nextLon = drag.lon - (event.clientX - drag.x) * 0.4
        const nextLat = Math.min(
          80,
          Math.max(-80, drag.lat + (event.clientY - drag.y) * 0.3)
        )
        onStateChange({ ...state, lon: nextLon, lat: nextLat })
      }}
      onPointerUp={() => {
        dragRef.current = null
      }}
    />
  )
}
