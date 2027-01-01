import Autoplay from "embla-carousel-autoplay"
import { ExternalLink } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { useLand } from "@/hooks/use-land"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { drawHemisphereMaps, drawProjectedMap } from "@/lib/earth/draw-map"
import { type LandPolygon } from "@/lib/earth/land"
import {
  CLASSROOM_PROJECTIONS,
  MAP_PROJECTIONS_LEARN_MORE_URL,
  projectionCaption,
  type ClassroomProjection,
} from "@/lib/earth/projections"
import { cn } from "@/lib/utils"

const CYCLE_MS = 5000

function drawProjection(
  canvas: HTMLCanvasElement,
  land: LandPolygon[],
  lakes: LandPolygon[],
  projection: ClassroomProjection
) {
  const width = canvas.clientWidth || 1
  const height = canvas.clientHeight || 1
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext("2d")
  if (!context) return
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)

  if (projection.layout === "hemispheres") {
    drawHemisphereMaps(
      context,
      land,
      lakes,
      projection.fitObject,
      width,
      height
    )
    return
  }

  drawProjectedMap(
    context,
    land,
    lakes,
    projection.create(),
    projection.fitObject,
    projection.polarRings ?? true,
    [
      [18, 18],
      [width - 18, height - 18],
    ]
  )
}

function ProjectionCanvas({
  projection,
  land,
  lakes,
}: {
  projection: ClassroomProjection
  land: LandPolygon[] | null
  lakes: LandPolygon[] | null
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !land) return

    const draw = () => {
      drawProjection(canvas, land, lakes ?? [], projection)
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
    }
  }, [lakes, land, projection])

  return (
    <canvas
      ref={canvasRef}
      className="aspect-16/10 w-full bg-[#07141f]"
      aria-label={`${projectionCaption(projection)} map of Earth`}
    />
  )
}

export function ProjectionMap() {
  const { land, lakes, error } = useLand()
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const [autoplayEnabled, setAutoplayEnabled] = useState(() => {
    if (typeof window === "undefined") return false
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  })
  const projection = CLASSROOM_PROJECTIONS[index] ?? CLASSROOM_PROJECTIONS[0]!
  const plugins = useMemo(
    () =>
      autoplayEnabled
        ? [
            Autoplay({
              delay: CYCLE_MS,
              stopOnMouseEnter: true,
              stopOnInteraction: false,
            }),
          ]
        : [],
    [autoplayEnabled]
  )

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => {
      setAutoplayEnabled(!media.matches)
    }

    onChange()
    media.addEventListener("change", onChange)
    return () => {
      media.removeEventListener("change", onChange)
    }
  }, [])

  useEffect(() => {
    if (!api) return

    const onSelect = () => {
      setIndex(api.selectedScrollSnap())
    }

    onSelect()
    api.on("select", onSelect)
    api.on("reInit", onSelect)
    return () => {
      api.off("select", onSelect)
      api.off("reInit", onSelect)
    }
  }, [api])

  if (error) {
    return (
      <p className="px-3 py-8 text-center text-sm text-muted-foreground">
        {error}
      </p>
    )
  }

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true, align: "start" }}
      plugins={plugins}
      className="w-full"
      tabIndex={0}
      aria-label="Map projections"
    >
      <div className="relative">
        <CarouselContent className="ml-0">
          {CLASSROOM_PROJECTIONS.map((item) => (
            <CarouselItem key={item.id} className="pl-0">
              <ProjectionCanvas projection={item} land={land} lakes={lakes} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-3 bg-background/90" />
        <CarouselNext className="right-3 bg-background/90" />
      </div>

      <div className="space-y-1 px-3 py-3 text-center">
        <p className="text-sm text-foreground">
          {projectionCaption(projection)}
        </p>
        {projection.note ? (
          <p className="text-xs text-muted-foreground">
            <a
              href={projection.note.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-2"
            >
              {projection.note.text}
              <ExternalLink aria-hidden className="size-3 shrink-0" />
              <span className="sr-only">(opens in new tab)</span>
            </a>
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          <a
            href={MAP_PROJECTIONS_LEARN_MORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-2"
          >
            Learn more about map projections
            <ExternalLink aria-hidden className="size-3 shrink-0" />
            <span className="sr-only">(opens in new tab)</span>
          </a>
        </p>
        <div
          className="flex items-center justify-center gap-1.5 pt-2"
          role="tablist"
          aria-label="Projection slides"
        >
          {CLASSROOM_PROJECTIONS.map((item, itemIndex) => {
            const selected = itemIndex === index
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Show ${projectionCaption(item)}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  selected
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-muted-foreground/35 hover:bg-muted-foreground/60"
                )}
                onClick={() => {
                  api?.scrollTo(itemIndex)
                }}
              />
            )
          })}
        </div>
      </div>
    </Carousel>
  )
}
