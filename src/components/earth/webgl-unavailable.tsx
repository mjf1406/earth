import { HomeGlobePreview } from "@/components/earth/home-previews"
import type { ContinentId, OceanId } from "@/lib/earth/geo-math"
import { cn } from "@/lib/utils"

export function WebGLUnavailable({
  lon = 10,
  lat = 12,
  showGrid = false,
  showCountries = false,
  highlightOcean = null,
  highlightContinent = null,
  transparent = false,
}: {
  lon?: number
  lat?: number
  showGrid?: boolean
  showCountries?: boolean
  highlightOcean?: OceanId | null
  highlightContinent?: ContinentId | null
  transparent?: boolean
}) {
  return (
    <div
      className={cn(
        "relative h-full min-h-48 w-full text-center text-white",
        transparent
          ? "bg-transparent"
          : "flex flex-col items-center justify-center gap-3 bg-[#07141f] p-4"
      )}
    >
      <div
        className={cn(
          "aspect-square",
          transparent ? "h-full w-full" : "w-[min(100%,22rem)]"
        )}
      >
        <HomeGlobePreview
          lon={lon}
          lat={lat}
          showGrid={showGrid}
          showCountries={showCountries}
          highlightOcean={highlightOcean}
          highlightContinent={highlightContinent}
          label="Earth"
          className="h-full w-full rounded-full"
        />
      </div>
      {transparent ? (
        <p className="pointer-events-none absolute inset-x-3 top-3 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          3D graphics are off, so this globe cannot spin.
        </p>
      ) : (
        <p className="max-w-sm text-sm leading-relaxed text-white/85">
          This browser cannot show the spinning 3D globe. Try another browser,
          or ask a grown-up to turn on graphics acceleration.
        </p>
      )}
    </div>
  )
}
