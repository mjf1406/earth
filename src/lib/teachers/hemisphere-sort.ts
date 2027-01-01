import {
  continentForModel,
  continentsInModel,
  DISPLAYED_CONTINENT_LABELS,
  type ContinentModelId,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import type { ContinentId, HemisphereId } from "@/lib/earth/geo-math"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import type { MapBox } from "@/lib/teachers/worksheet-map"

export type HemisphereReach = "yes" | "part" | "no"

export type HemisphereSortRow = {
  id: DisplayedContinentId
  label: string
  north: HemisphereReach
  south: HemisphereReach
  east: HemisphereReach
  west: HemisphereReach
}

export const HEMISPHERE_COLUMNS: HemisphereId[] = [
  "north",
  "south",
  "east",
  "west",
]

const SEVEN_REACH: Record<
  ContinentId,
  Record<HemisphereId, HemisphereReach>
> = {
  africa: { north: "yes", south: "yes", east: "yes", west: "yes" },
  antarctica: { north: "no", south: "yes", east: "yes", west: "yes" },
  asia: { north: "yes", south: "part", east: "yes", west: "part" },
  australia: { north: "no", south: "yes", east: "yes", west: "no" },
  europe: { north: "yes", south: "no", east: "yes", west: "yes" },
  "north-america": { north: "yes", south: "no", east: "no", west: "yes" },
  "south-america": { north: "part", south: "yes", east: "no", west: "yes" },
}

const REACH_RANK: Record<HemisphereReach, number> = {
  no: 0,
  part: 1,
  yes: 2,
}

export function hemisphereReachLabel(reach: HemisphereReach): string {
  if (reach === "yes") return "yes"
  if (reach === "part") return "a little"
  return "no"
}

export function strongerReach(
  left: HemisphereReach,
  right: HemisphereReach
): HemisphereReach {
  return REACH_RANK[left] >= REACH_RANK[right] ? left : right
}

export function hemisphereSortRows(
  model: ContinentModelId
): HemisphereSortRow[] {
  return continentsInModel(model).map((id) => {
    const members = sevenMembers(id, model)
    const reach = {
      north: "no" as HemisphereReach,
      south: "no" as HemisphereReach,
      east: "no" as HemisphereReach,
      west: "no" as HemisphereReach,
    }
    for (const member of members) {
      const next = SEVEN_REACH[member]
      reach.north = strongerReach(reach.north, next.north)
      reach.south = strongerReach(reach.south, next.south)
      reach.east = strongerReach(reach.east, next.east)
      reach.west = strongerReach(reach.west, next.west)
    }
    return {
      id,
      label: DISPLAYED_CONTINENT_LABELS[id],
      ...reach,
    }
  })
}

export function hemisphereSortLayout(page: PageSize): {
  northSouth: MapBox
  eastWest: MapBox
  tableTop: number
  tableHeight: number
} {
  const gap = 6
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 8
  const tableHeight = 62
  const mapBottom = page.heightMm - PAGE_MARGIN_MM - tableHeight - 8
  const width = (page.widthMm - PAGE_MARGIN_MM * 2 - gap) / 2
  const height = Math.min(width * 0.5, Math.max(28, mapBottom - mapTop))
  const fittedWidth = height * 2
  const pairWidth = fittedWidth * 2 + gap
  const left = (page.widthMm - pairWidth) / 2
  return {
    northSouth: { x: left, y: mapTop, width: fittedWidth, height },
    eastWest: {
      x: left + fittedWidth + gap,
      y: mapTop,
      width: fittedWidth,
      height,
    },
    tableTop: mapTop + height + 8,
    tableHeight,
  }
}

function sevenMembers(
  id: DisplayedContinentId,
  model: ContinentModelId
): ContinentId[] {
  const members: ContinentId[] = []
  for (const continent of Object.keys(SEVEN_REACH) as ContinentId[]) {
    if (continentForModel(continent, model) === id) members.push(continent)
  }
  return members
}
