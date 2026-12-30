import type { ContinentId } from "./geo-math"

export const EARTH_OCEAN = "#1a7dd8"
export const EARTH_LAND = "#2fbf2a"
export const EARTH_ICE = "#d6fcfd"
export const EARTH_COAST = "#147a14"
export const EARTH_ICE_COAST = "#9ec9d6"

export const CONTINENT_FILL: Record<ContinentId, string> = {
  africa: "#e0b15a",
  antarctica: "#e8eef5",
  asia: "#d9784a",
  australia: "#c9a227",
  europe: "#6aa84f",
  "north-america": "#4f8fba",
  "south-america": "#7b6bb0",
}

export const EQUATOR_LINE = "#e10600"
export const PRIME_MERIDIAN_LINE = "#f0e442"
export const TROPIC_CANCER_LINE = "#c98400"
export const TROPIC_CAPRICORN_LINE = "#c98400"

export const TROPIC_CANCER_LAT = 23.44
export const TROPIC_CAPRICORN_LAT = -23.44
