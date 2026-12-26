import { useEffect, useState } from "react"

import { fetchCountries, type CountryFeature } from "@/lib/earth/countries"

export function useCountries() {
  const [countries, setCountries] = useState<CountryFeature[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchCountries()
      .then((next) => {
        if (!cancelled) setCountries(next)
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load the world map."
        )
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { countries, error }
}
