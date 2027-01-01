import type { NamedLineId } from "@/lib/earth/geo-math"
import {
  PRINT_LINES,
  type PrintLine,
} from "@/lib/earth/paper-globe/print-lines"
import {
  HEADING_MM,
  PAGE_MARGIN_MM,
  type PageSize,
} from "@/lib/teachers/page-size"
import {
  equirectangularProjection,
  projectLonLat,
  type MapBox,
  type MapPoint,
} from "@/lib/teachers/worksheet-map"

export type LabelStyle = "numbers" | "write"
export type MapCenter = "pacific" | "atlantic"

export type LineMarker = {
  lineId: NamedLineId
  number: number
  point: MapPoint
}

export function mapCenterLon(center: MapCenter): number {
  return center === "pacific" ? 150 : 0
}

export function imaginaryLinesLayout(page: PageSize): {
  map: MapBox
  listTop: number
} {
  const listHeight = 42
  const mapTop = PAGE_MARGIN_MM + HEADING_MM + 2
  const mapBottom = page.heightMm - PAGE_MARGIN_MM - listHeight - 6
  const width = page.widthMm - PAGE_MARGIN_MM * 2
  const height = Math.min(width * 0.5, Math.max(36, mapBottom - mapTop))
  const fittedWidth = height * 2
  return {
    map: {
      x: (page.widthMm - fittedWidth) / 2,
      y: mapTop,
      width: fittedWidth,
      height,
    },
    listTop: mapTop + height + 5,
  }
}

export function linePoints(line: PrintLine): Array<[number, number]> {
  return line.points.map((point) => [point.lon, point.lat])
}

export function placeLineMarkers(
  box: MapBox,
  center: MapCenter,
  lineIds: readonly NamedLineId[]
): LineMarker[] {
  const projection = equirectangularProjection(box, mapCenterLon(center))
  const markers: LineMarker[] = []
  for (const line of PRINT_LINES) {
    if (!lineIds.includes(line.id)) continue
    let best: MapPoint | null = null
    let bestScore = -Infinity
    for (const sample of line.points) {
      const point = projectLonLat(projection, sample.lon, sample.lat)
      if (!point) continue
      if (
        point.x < box.x + 2.4 ||
        point.y < box.y + 2.4 ||
        point.x > box.x + box.width - 2.4 ||
        point.y > box.y + box.height - 2.4
      ) {
        continue
      }
      const away = markers.every(
        (marker) =>
          Math.hypot(marker.point.x - point.x, marker.point.y - point.y) > 8
      )
      const score = (away ? 10 : 0) - Math.abs(sample.lat) * 0.02
      if (score > bestScore) {
        bestScore = score
        best = point
      }
    }
    if (best) {
      markers.push({ lineId: line.id, number: line.number, point: best })
    }
  }
  return markers
}
