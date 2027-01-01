import { useId, useMemo } from "react"
import type { GeoProjection } from "d3-geo"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_LAND,
  WORKSHEET_OCEAN,
} from "@/components/teachers/worksheet-frame"
import type { LandPolygon } from "@/lib/earth/land"
import { drawWorksheetMap, type MapBox } from "@/lib/teachers/worksheet-map"

export function WorksheetMapLayer({
  box,
  projection,
  land,
  lakes,
}: {
  box: MapBox
  projection: GeoProjection
  land: LandPolygon[]
  lakes: LandPolygon[]
}) {
  const drawing = useMemo(
    () => drawWorksheetMap(projection, land, lakes),
    [lakes, land, projection]
  )
  const clipId = useId().replace(/:/g, "")

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={box.x} y={box.y} width={box.width} height={box.height} />
        </clipPath>
      </defs>
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill={WORKSHEET_OCEAN}
      />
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
      </g>
    </>
  )
}
