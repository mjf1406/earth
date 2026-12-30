import { useEffect, useState } from "react"

import {
  fetchLakes,
  fetchLandWithLakeHoles,
  type LandPolygon,
} from "@/lib/earth/land"

export function useLand() {
  const [land, setLand] = useState<LandPolygon[] | null>(null)
  const [lakes, setLakes] = useState<LandPolygon[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchLandWithLakeHoles()
      .then((next) => {
        if (!cancelled) setLand(next)
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        setError(
          caught instanceof Error ? caught.message : "Could not load Earth."
        )
      })
    fetchLakes()
      .then((next) => {
        if (!cancelled) setLakes(next)
      })
      .catch(() => {
        if (!cancelled) setLakes([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { land, lakes, error }
}
