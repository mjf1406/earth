import { lazy, Suspense, type ComponentProps } from "react"

import { MapPlaceholder } from "@/components/earth/map-placeholder"
import { useAfterFirstPaint } from "@/hooks/use-after-first-paint"
import { cn } from "@/lib/utils"

const HomeGlobePreview = lazy(() =>
  import("@/components/earth/home-previews").then((module) => ({
    default: module.HomeGlobePreview,
  }))
)

const HomeProjectionPreview = lazy(() =>
  import("@/components/earth/home-previews").then((module) => ({
    default: module.HomeProjectionPreview,
  }))
)

const ProjectionMap = lazy(() =>
  import("@/components/earth/projection-map").then((module) => ({
    default: module.ProjectionMap,
  }))
)

export function DeferredHomeGlobePreview(
  props: ComponentProps<
    typeof import("@/components/earth/home-previews").HomeGlobePreview
  >
) {
  const ready = useAfterFirstPaint()
  const placeholder = (
    <MapPlaceholder
      className={cn("aspect-square w-full", props.className)}
      label={props.label}
    />
  )

  if (!ready) return placeholder

  return (
    <Suspense fallback={placeholder}>
      <HomeGlobePreview {...props} />
    </Suspense>
  )
}

export function DeferredHomeProjectionPreview(
  props: ComponentProps<
    typeof import("@/components/earth/home-previews").HomeProjectionPreview
  >
) {
  const ready = useAfterFirstPaint()
  const placeholder = (
    <MapPlaceholder
      className={cn("aspect-video w-full", props.className)}
      label={props.label}
    />
  )

  if (!ready) return placeholder

  return (
    <Suspense fallback={placeholder}>
      <HomeProjectionPreview {...props} />
    </Suspense>
  )
}

export function DeferredProjectionMap() {
  const ready = useAfterFirstPaint()
  const placeholder = (
    <MapPlaceholder className="aspect-16/10 w-full" label="Map of Earth" />
  )

  if (!ready) return placeholder

  return (
    <Suspense fallback={placeholder}>
      <ProjectionMap />
    </Suspense>
  )
}
