import { useEffect, useState } from "react"

import {
  fetchSeafloorAge,
  type SeafloorAgeGrid,
} from "@/lib/earth/plates/seafloor-age"

export function useSeafloorAge() {
  const [grid, setGrid] = useState<SeafloorAgeGrid | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchSeafloorAge()
      .then((next) => {
        if (!cancelled) setGrid(next)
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

  return { grid, error }
}
