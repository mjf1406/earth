import type { ContinentId, OceanId } from "./geo-math"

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
export const ARCTIC_CIRCLE_LINE = "#7dd3fc"
export const ANTARCTIC_CIRCLE_LINE = "#7dd3fc"
export const DATE_LINE = "#c084fc"
export const TIMEZONE_BAND_A = 0x38bdf8
export const TIMEZONE_BAND_B = 0x818cf8

export const HEMISPHERE_TINT = {
  north: 0xfbbf24,
  south: 0x38bdf8,
  east: 0x4ade80,
  west: 0xc084fc,
} as const

export const HEMISPHERE_CUT_FACE = 0x3aa0e8

export const OCEAN_FILL: Record<OceanId, string> = {
  pacific: "#1565c0",
  atlantic: "#00838f",
  indian: "#0277bd",
  southern: "#5c6bc0",
  arctic: "#4dd0e1",
}

export const OCEAN_FILL_DIM: Record<OceanId, string> = {
  pacific: "#0d3d73",
  atlantic: "#04555c",
  indian: "#014a75",
  southern: "#3d4680",
  arctic: "#2a8a96",
}

export const WORLD_OCEAN_FILL = "#1a7dd8"

export const TROPIC_CANCER_LAT = 23.44
export const TROPIC_CAPRICORN_LAT = -23.44
export const ARCTIC_CIRCLE_LAT = 66.56
export const ANTARCTIC_CIRCLE_LAT = -66.56
