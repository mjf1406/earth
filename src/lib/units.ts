export type UnitSystem = "metric" | "imperial"

export const UNITS_STORAGE_KEY = "units"

const UNIT_SYSTEMS: UnitSystem[] = ["metric", "imperial"]

/** International mile: 1 mi = 1.609344 km, so 1 km² = 1 / 1.609344² sq mi. */
export const SQ_MI_PER_KM2 = 1 / 1.609344 ** 2
export const FEET_PER_METER = 3.280839895013123

export function isUnitSystem(value: string | null): value is UnitSystem {
  if (value === null) return false
  return UNIT_SYSTEMS.includes(value as UnitSystem)
}

export function defaultUnitSystem(locale: string | undefined): UnitSystem {
  if (!locale) return "metric"
  const primary = locale.split(",")[0]?.trim().toLowerCase() ?? ""
  if (primary === "en-us" || primary.startsWith("en-us-")) return "imperial"
  return "metric"
}

export function km2ToSqMi(areaKm2: number): number {
  return areaKm2 * SQ_MI_PER_KM2
}

export function metersToFeet(meters: number): number {
  return meters * FEET_PER_METER
}

export function celsiusToFahrenheit(tempC: number): number {
  return (tempC * 9) / 5 + 32
}
