import { useSyncExternalStore } from "react"

import {
  getEarthyPlacementServerSnapshot,
  getEarthyPlacementSnapshot,
  subscribeEarthyPlacement,
  type EarthyPlacement,
} from "@/lib/earth/earthy-country"

export function useEarthyPlacement(): EarthyPlacement {
  return useSyncExternalStore(
    subscribeEarthyPlacement,
    getEarthyPlacementSnapshot,
    getEarthyPlacementServerSnapshot
  )
}
