import type { EarthyPlacement } from "./earthy-country"
import { EARTHY_VIEW_CENTERS } from "./earthy-pin"
import type { LatLon } from "./geo-math"

export function earthyGreeting(placement: EarthyPlacement): string {
  if (placement.kind === "country") {
    return `Hi! I found you in ${placement.country.name}.`
  }
  return "Hi! Pick your country and I'll drop a pin."
}

export function earthyPlacementNote(placement: EarthyPlacement): string {
  if (placement.kind === "fallback") {
    return "We could not guess your country from the timezone on this device. We don't use your IP address or GPS."
  }
  if (placement.source === "saved") {
    return `You're seeing ${placement.country.name} because you picked it. We first guess from this device's timezone, not your IP.`
  }
  return "We guessed this from the timezone on this device. We don't use your IP address or GPS."
}

export function earthyGlobeFocus(placement: EarthyPlacement): LatLon {
  if (placement.kind === "country") {
    return { lat: placement.country.lat, lon: placement.country.lon }
  }
  const [lon, lat] = EARTHY_VIEW_CENTERS[placement.view]
  return { lat, lon }
}

export function earthyUserPin(placement: EarthyPlacement): LatLon | null {
  if (placement.kind !== "country") return null
  return { lat: placement.country.lat, lon: placement.country.lon }
}
