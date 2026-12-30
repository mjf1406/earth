import {
  earthyCountries,
  earthyZones,
  type EarthyCountryRecord,
} from "./earthy-data"
import type { EarthyView } from "./earthy-pin"

export const EARTHY_COUNTRY_STORAGE_KEY = "earthy-country"
export const EARTHY_PLACEMENT_EVENT = "earthy-placement"

export type EarthyPlacement =
  | {
      kind: "country"
      code: string
      country: EarthyCountryRecord
      source: "saved" | "timezone"
    }
  | {
      kind: "fallback"
      view: EarthyView
    }

const FALLBACK_PLACEMENT: EarthyPlacement = {
  kind: "fallback",
  view: "north-america",
}

let cachedPlacement: EarthyPlacement = FALLBACK_PLACEMENT
let cacheReady = false

export function isEarthyCountryCode(
  code: string
): code is keyof typeof earthyCountries {
  return Object.hasOwn(earthyCountries, code)
}

export function countryFromTimeZone(timeZone: string): string | null {
  const code = earthyZones[timeZone]
  if (!code || !isEarthyCountryCode(code)) return null
  return code
}

export function readSavedEarthyCountry(): string | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(EARTHY_COUNTRY_STORAGE_KEY)
    if (!raw || !isEarthyCountryCode(raw)) return null
    return raw
  } catch {
    return null
  }
}

export function earthyView(placement: EarthyPlacement): EarthyView {
  return placement.kind === "country" ? placement.country.view : placement.view
}

export function earthyLogoSrc(placement: EarthyPlacement): string {
  return `/earthy/earthy-${earthyView(placement)}.svg`
}

function placementKey(placement: EarthyPlacement): string {
  return placement.kind === "country"
    ? `country:${placement.code}:${placement.source}`
    : `fallback:${placement.view}`
}

export function invalidateEarthyPlacementCache(): void {
  cacheReady = false
}

export function getEarthyPlacementSnapshot(): EarthyPlacement {
  if (typeof window === "undefined") return FALLBACK_PLACEMENT
  const next = resolveEarthyPlacement()
  if (cacheReady && placementKey(cachedPlacement) === placementKey(next)) {
    return cachedPlacement
  }
  cachedPlacement = next
  cacheReady = true
  return cachedPlacement
}

export function getEarthyPlacementServerSnapshot(): EarthyPlacement {
  return FALLBACK_PLACEMENT
}

export function subscribeEarthyPlacement(
  onStoreChange: () => void
): () => void {
  if (typeof window === "undefined") return () => {}

  const onStorage = (event: StorageEvent) => {
    if (event.key != null && event.key !== EARTHY_COUNTRY_STORAGE_KEY) return
    invalidateEarthyPlacementCache()
    onStoreChange()
  }
  const onLocal = () => {
    invalidateEarthyPlacementCache()
    onStoreChange()
  }

  window.addEventListener("storage", onStorage)
  window.addEventListener(EARTHY_PLACEMENT_EVENT, onLocal)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(EARTHY_PLACEMENT_EVENT, onLocal)
  }
}

export function saveEarthyCountry(code: string): void {
  if (!isEarthyCountryCode(code)) return
  localStorage.setItem(EARTHY_COUNTRY_STORAGE_KEY, code)
  invalidateEarthyPlacementCache()
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EARTHY_PLACEMENT_EVENT))
  }
}

export function resolveEarthyPlacement(): EarthyPlacement {
  const saved = readSavedEarthyCountry()
  if (saved) {
    return {
      kind: "country",
      code: saved,
      country: earthyCountries[saved],
      source: "saved",
    }
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const fromZone = countryFromTimeZone(timeZone)
  if (fromZone) {
    return {
      kind: "country",
      code: fromZone,
      country: earthyCountries[fromZone],
      source: "timezone",
    }
  }

  return { kind: "fallback", view: "north-america" }
}
