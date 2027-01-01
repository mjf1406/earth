import { useEffect, useState } from "react"

import { fetchCountries, type CountryFeature } from "@/lib/earth/countries"
import { fetchLakes, fetchLand, type LandPolygon } from "@/lib/earth/land"

export type EarthMapLoad =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready"
      land: LandPolygon[]
      lakes: LandPolygon[]
      countries: CountryFeature[]
    }

export function useEarthMapData(reload: number): EarthMapLoad {
  const [load, setLoad] = useState<EarthMapLoad>({ status: "loading" })

  useEffect(() => {
    let cancelled = false
    setLoad({ status: "loading" })
    Promise.all([
      fetchLand(),
      fetchLakes().catch(() => [] as LandPolygon[]),
      fetchCountries(),
    ])
      .then(([land, lakes, countries]) => {
        if (!cancelled) setLoad({ status: "ready", land, lakes, countries })
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" })
      })
    return () => {
      cancelled = true
    }
  }, [reload])

  return load
}
