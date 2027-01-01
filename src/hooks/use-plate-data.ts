import { useEffect, useState } from "react"

import {
  fetchPlateGlobeData,
  type PlateGlobeData,
} from "@/lib/earth/plates/load"

export function usePlateData() {
  const [data, setData] = useState<PlateGlobeData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchPlateGlobeData()
      .then((next) => {
        if (!cancelled) setData(next)
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        setError(
          caught instanceof Error ? caught.message : "Could not load Earth."
        )
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { data, error }
}
