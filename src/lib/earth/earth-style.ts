import type { DisplayedContinentId } from "./continents"
import type { ContinentId, OceanId } from "./geo-math"

export const EARTH_OCEAN = "#1a7dd8"
export const EARTH_LAND = "#2fbf2a"
export const EARTH_ICE = "#d6fcfd"
export const EARTH_COAST = "#147a14"
export const EARTH_ICE_COAST = "#9ec9d6"

export const CONTINENT_FILL: Record<ContinentId, string> = {
  africa: "#D55E00",
  antarctica: "#E8F4FC",
  asia: "#E69F00",
  australia: "#009E73",
  europe: "#0072B2",
  "north-america": "#CC79A7",
  "south-america": "#56B4E9",
}

export const DISPLAYED_CONTINENT_FILL: Record<DisplayedContinentId, string> = {
  ...CONTINENT_FILL,
  eurasia: "#F0E442",
  americas: "#882255",
  america: "#332288",
  oceania: "#44AA99",
  "afro-eurasia": "#117733",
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

/** Classroom paint colors for found oceans. Distinct in normal vision and common color deficiencies. */
export const OCEAN_PAINT: Record<OceanId, string> = {
  pacific: "#E69F00",
  atlantic: "#009E73",
  indian: "#CC79A7",
  southern: "#D55E00",
  arctic: "#F0E442",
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
