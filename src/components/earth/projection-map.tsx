import { geoGraticule10, geoPath } from "d3-geo"
import { useEffect, useRef, useState } from "react"

import { useLand } from "@/hooks/use-land"
import {
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
} from "@/lib/earth/earth-style"
import { landFeatureCollection } from "@/lib/earth/land"
import { CLASSROOM_PROJECTIONS } from "@/lib/earth/projections"

const CYCLE_MS = 5000

export function ProjectionMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { land, error } = useLand()
  const [index, setIndex] = useState(0)
  const projection = CLASSROOM_PROJECTIONS[index] ?? CLASSROOM_PROJECTIONS[0]!

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % CLASSROOM_PROJECTIONS.length)
    }, CYCLE_MS)
    return () => {
      window.clearInterval(timer)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !land) return

    const draw = () => {
      const width = canvas.clientWidth || 1
      const height = canvas.clientHeight || 1
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const context = canvas.getContext("2d")
      if (!context) return
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)

      const nextProjection = projection.create()
      nextProjection.fitExtent(
        [
          [18, 18],
          [width - 18, height - 18],
        ],
        { type: "Sphere" }
      )
      const path = geoPath(nextProjection, context)
      const features = landFeatureCollection(land)

      context.beginPath()
      path({ type: "Sphere" })
      context.fillStyle = EARTH_OCEAN
      context.fill()

      context.beginPath()
      path(geoGraticule10())
      context.strokeStyle = "rgba(215, 243, 255, 0.35)"
      context.lineWidth = 1
      context.stroke()

      for (const feature of features.features) {
        const ice = feature.properties.ice
        context.beginPath()
        path(feature)
        context.fillStyle = ice ? EARTH_ICE : EARTH_LAND
        context.fill()
        context.strokeStyle = ice ? EARTH_ICE_COAST : EARTH_COAST
        context.lineWidth = 0.8
        context.stroke()
      }

      context.beginPath()
      path({ type: "Sphere" })
      context.strokeStyle = "rgba(10, 75, 205, 0.55)"
      context.lineWidth = 1.5
      context.stroke()
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
    }
  }, [land, projection])

  if (error) {
    return (
      <p className="px-3 py-8 text-center text-sm text-muted-foreground">
        {error}
      </p>
    )
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="aspect-16/10 w-full bg-[#07141f]"
        aria-label={`${projection.name} map of Earth`}
      />
      <p className="px-3 py-2 text-center text-xs text-muted-foreground">
        {projection.name}
      </p>
    </div>
  )
}
