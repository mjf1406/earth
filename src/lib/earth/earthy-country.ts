import {
  earthyCountries,
  earthyZones,
  type EarthyCountryRecord,
} from "./earthy-data"
import type { EarthyView } from "./earthy-pin"

export const EARTHY_COUNTRY_STORAGE_KEY = "earthy-country"

export type EarthyPlacement =
  | {
      kind: "country"
      code: string
      country: EarthyCountryRecord
    }
  | {
      kind: "fallback"
      view: EarthyView
    }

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

export function saveEarthyCountry(code: string): void {
  if (!isEarthyCountryCode(code)) return
  localStorage.setItem(EARTHY_COUNTRY_STORAGE_KEY, code)
}

export function resolveEarthyPlacement(): EarthyPlacement {
  const saved = readSavedEarthyCountry()
  if (saved) {
    return {
      kind: "country",
      code: saved,
      country: earthyCountries[saved],
    }
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const fromZone = countryFromTimeZone(timeZone)
  if (fromZone) {
    return {
      kind: "country",
      code: fromZone,
      country: earthyCountries[fromZone],
    }
  }

  return { kind: "fallback", view: "north-america" }
}
