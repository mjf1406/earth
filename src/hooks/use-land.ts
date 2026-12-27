import { useEffect, useState } from "react"

import { fetchLand, type LandPolygon } from "@/lib/earth/land"

export function useLand() {
  const [land, setLand] = useState<LandPolygon[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchLand()
      .then((next) => {
        if (!cancelled) setLand(next)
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

  return { land, error }
}
