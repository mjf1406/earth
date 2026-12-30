import { lazy, Suspense } from "react"

import type { GlobeCanvasProps } from "@/components/earth/globe-canvas"
import { useAfterFirstPaint } from "@/hooks/use-after-first-paint"
import { EARTH_OCEAN } from "@/lib/earth/earth-style"

const GlobeCanvas = lazy(() =>
  import("@/components/earth/globe-canvas").then((module) => ({
    default: module.GlobeCanvas,
  }))
)

function GlobePlaceholder() {
  return (
    <div
      className="h-full w-full rounded-full"
      style={{ background: EARTH_OCEAN }}
      aria-hidden
    />
  )
}

export function DeferredGlobeCanvas(props: GlobeCanvasProps) {
  const ready = useAfterFirstPaint()

  if (!ready) return <GlobePlaceholder />

  return (
    <Suspense fallback={<GlobePlaceholder />}>
      <GlobeCanvas {...props} />
    </Suspense>
  )
}
