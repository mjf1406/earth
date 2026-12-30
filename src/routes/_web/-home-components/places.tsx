import { Link } from "@tanstack/react-router"

import { DeferredHomeGlobePreview } from "@/components/earth/deferred-home-maps"
import {
  CONTINENT_CENTERS,
  CONTINENT_IDS,
  CONTINENT_LABELS,
  OCEAN_CENTERS,
  OCEAN_IDS,
  OCEAN_LABELS,
} from "@/lib/earth/geo-math"

export function PlacesSection() {
  return (
    <section id="places" className="container px-4 py-20 sm:py-28 lg:px-8">
      <h2 className="mb-2 text-center text-lg tracking-wider text-link">
        Places
      </h2>
      <h2 className="mb-4 text-center font-heading text-3xl font-bold md:text-4xl">
        Visit a continent or ocean
      </h2>
      <h3 className="mx-auto mb-10 max-w-2xl text-center text-xl text-muted-foreground">
        Open the globe and find the seven continents and five oceans.
      </h3>

      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
        {CONTINENT_IDS.map((id) => {
          const center = CONTINENT_CENTERS[id]
          return (
            <Link
              key={id}
              to="/concepts/continents"
              className="group flex flex-col items-center gap-2 rounded-2xl px-2 py-3 text-center transition-colors hover:bg-muted/70"
            >
              <span className="flex size-16 items-center justify-center overflow-hidden rounded-full sm:size-20">
                <DeferredHomeGlobePreview
                  lon={center.lon}
                  lat={center.lat}
                  highlightContinent={id}
                  showCountries
                  label={`${CONTINENT_LABELS[id]} globe`}
                  className="size-full rounded-full drop-shadow-md transition-transform duration-300 group-hover:scale-110"
                />
              </span>
              <span className="font-heading text-sm tracking-wide">
                {CONTINENT_LABELS[id]}
              </span>
            </Link>
          )
        })}
      </div>

      <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
        {OCEAN_IDS.map((id) => {
          const center = OCEAN_CENTERS[id]
          return (
            <Link
              key={id}
              to="/concepts/oceans"
              className="group flex flex-col items-center gap-2 rounded-2xl px-2 py-3 text-center transition-colors hover:bg-muted/70"
            >
              <span className="flex size-16 items-center justify-center overflow-hidden rounded-full sm:size-20">
                <DeferredHomeGlobePreview
                  lon={center.lon}
                  lat={center.lat}
                  highlightOcean={id}
                  label={`${OCEAN_LABELS[id]} globe`}
                  className="size-full rounded-full drop-shadow-md transition-transform duration-300 group-hover:scale-110"
                />
              </span>
              <span className="font-heading text-sm tracking-wide">
                {OCEAN_LABELS[id]}
              </span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
