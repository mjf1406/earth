import { useId, useMemo, type ReactNode } from "react"
import type { GeoProjection } from "d3-geo"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_INK,
  WORKSHEET_LAND,
  WORKSHEET_OCEAN,
} from "@/components/teachers/worksheet-frame"
import { formatLatitude, formatLongitude } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import {
  drawWorksheetMap,
  equirectangularProjection,
  linePath,
  meridianPoints,
  parallelPoints,
  projectLonLat,
  type MapBox,
} from "@/lib/teachers/worksheet-map"

const GRID = "#94a3b8"
const EQUATOR = "#9f1239"
const MERIDIAN = "#92400e"

export function WorksheetGridMap({
  box,
  land,
  lakes,
  children,
}: {
  box: MapBox
  land: LandPolygon[]
  lakes: LandPolygon[]
  children?: (projection: GeoProjection) => ReactNode
}) {
  const projection = useMemo(() => equirectangularProjection(box), [box])
  const drawing = useMemo(
    () => drawWorksheetMap(projection, land, lakes),
    [lakes, land, projection]
  )
  const clipId = useId().replace(/:/g, "")
  const lats = gridValues(-80, 80)
  const lons = gridValues(-180, 170)

  return (
    <g>
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill={WORKSHEET_OCEAN}
        stroke={WORKSHEET_INK}
        strokeWidth="0.3"
      />
      <defs>
        <clipPath id={clipId}>
          <rect x={box.x} y={box.y} width={box.width} height={box.height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {drawing.land.map((path, index) => (
          <path
            key={`land-${index}`}
            d={path.d}
            fill={path.ice ? WORKSHEET_ICE : WORKSHEET_LAND}
            stroke={WORKSHEET_COAST}
            strokeWidth="0.15"
          />
        ))}
        {drawing.lakes.map((path, index) => (
          <path
            key={`lake-${index}`}
            d={path.d}
            fill={WORKSHEET_OCEAN}
            stroke={WORKSHEET_COAST}
            strokeWidth="0.12"
          />
        ))}
        {lats.map((lat) => (
          <path
            key={`lat-${lat}`}
            d={linePath(projection, parallelPoints(lat))}
            fill="none"
            stroke={lat === 0 ? EQUATOR : GRID}
            strokeWidth={lat === 0 ? 0.55 : 0.16}
          />
        ))}
        {lons.map((lon) => (
          <path
            key={`lon-${lon}`}
            d={linePath(projection, meridianPoints(lon))}
            fill="none"
            stroke={lon === 0 ? MERIDIAN : GRID}
            strokeWidth={lon === 0 ? 0.55 : 0.16}
          />
        ))}
        {children?.(projection)}
      </g>
      {lats
        .filter((lat) => lat % 20 === 0)
        .map((lat) => {
          const point = projectLonLat(projection, -180, lat)
          if (!point) return null
          return (
            <text
              key={`lat-label-${lat}`}
              x={box.x - 1.4}
              y={point.y + 0.8}
              textAnchor="end"
              fill={WORKSHEET_INK}
              fontSize="2.2"
              fontFamily="Space Grotesk, sans-serif"
            >
              {formatLatitude(lat)}
            </text>
          )
        })}
      {lons
        .filter((lon) => lon % 30 === 0)
        .map((lon) => {
          const point = projectLonLat(projection, lon, -90)
          if (!point) return null
          return (
            <text
              key={`lon-label-${lon}`}
              x={point.x}
              y={box.y + box.height + 3.4}
              textAnchor="middle"
              fill={WORKSHEET_INK}
              fontSize="2.1"
              fontFamily="Space Grotesk, sans-serif"
            >
              {formatLongitude(lon)}
            </text>
          )
        })}
    </g>
  )
}

function gridValues(min: number, max: number): number[] {
  const values: number[] = []
  for (let value = min; value <= max; value += 10) values.push(value)
  return values
}
