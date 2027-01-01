import { useId, useMemo } from "react"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_INK,
  WORKSHEET_LAND,
  WORKSHEET_OCEAN,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { formatLatitude, formatLongitude } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  coordinateHuntLayout,
  type CoordinateHuntSheet,
  type HuntItem,
} from "@/lib/teachers/coordinate-hunt"
import {
  drawWorksheetMap,
  equirectangularProjection,
  linePath,
  meridianPoints,
  parallelPoints,
  projectLonLat,
} from "@/lib/teachers/worksheet-map"

const GRID = "#94a3b8"
const EQUATOR = "#9f1239"
const MERIDIAN = "#92400e"

export function CoordinateHuntSheet({
  page,
  land,
  lakes,
  hunt,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  hunt: CoordinateHuntSheet
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = coordinateHuntLayout(page)
  const projection = useMemo(
    () => equirectangularProjection(layout.map),
    [layout.map]
  )
  const drawing = useMemo(
    () => drawWorksheetMap(projection, land, lakes),
    [lakes, land, projection]
  )
  const clipId = useId().replace(/:/g, "")
  const lats = gridValues(-80, 80)
  const lons = gridValues(-180, 170)

  return (
    <WorksheetFrame
      page={page}
      title="Coordinate hunt"
      answerKey={answerKey}
      preview={preview}
      sheetNote={`Sheet #${hunt.seed}`}
      ariaLabel={
        answerKey ? "Coordinate hunt answer key" : "Coordinate hunt worksheet"
      }
    >
      <defs>
        <clipPath id={clipId}>
          <rect
            x={layout.map.x}
            y={layout.map.y}
            width={layout.map.width}
            height={layout.map.height}
          />
        </clipPath>
      </defs>
      <rect
        x={layout.map.x}
        y={layout.map.y}
        width={layout.map.width}
        height={layout.map.height}
        fill={WORKSHEET_OCEAN}
        stroke={WORKSHEET_INK}
        strokeWidth="0.3"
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
        {hunt.items.map((item) => {
          const showPin = answerKey || item.task === "read"
          if (!showPin) return null
          return (
            <HuntPin key={item.letter} item={item} projection={projection} />
          )
        })}
      </g>
      {lats
        .filter((lat) => lat % 20 === 0)
        .map((lat) => {
          const point = projectLonLat(projection, -180, lat)
          if (!point) return null
          return (
            <text
              key={`lat-label-${lat}`}
              x={layout.map.x - 1.4}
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
              y={layout.map.y + layout.map.height + 3.4}
              textAnchor="middle"
              fill={WORKSHEET_INK}
              fontSize="2.1"
              fontFamily="Space Grotesk, sans-serif"
            >
              {formatLongitude(lon)}
            </text>
          )
        })}
      <HuntList
        items={hunt.items}
        answerKey={answerKey}
        x={PAGE_MARGIN_MM}
        y={layout.listTop}
        width={page.widthMm - PAGE_MARGIN_MM * 2}
      />
    </WorksheetFrame>
  )
}

function HuntPin({
  item,
  projection,
}: {
  item: HuntItem
  projection: ReturnType<typeof equirectangularProjection>
}) {
  const point = projectLonLat(projection, item.point.lon, item.point.lat)
  if (!point) return null
  return (
    <g>
      <circle
        cx={point.x}
        cy={point.y}
        r="2.1"
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.25"
      />
      <text
        x={point.x}
        y={point.y + 1}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.6"
        fontFamily="Oxanium, sans-serif"
      >
        {item.letter}
      </text>
    </g>
  )
}

function HuntList({
  items,
  answerKey,
  x,
  y,
  width,
}: {
  items: HuntItem[]
  answerKey: boolean
  x: number
  y: number
  width: number
}) {
  const colWidth = width / 2
  return (
    <g
      fill={WORKSHEET_INK}
      fontFamily="Space Grotesk, sans-serif"
      fontSize="2.7"
    >
      <text x={x} y={y} fontFamily="Oxanium, sans-serif" fontSize="3.1">
        Latitude comes first. Name the continent or ocean for each plotted
        point.
      </text>
      {items.map((item, index) => {
        const column = index < 4 ? 0 : 1
        const row = index % 4
        const lineX = x + column * colWidth
        const lineY = y + 6 + row * 4.6
        if (item.task === "plot") {
          return (
            <text key={item.letter} x={lineX} y={lineY}>
              {item.letter}. {item.coordinates}
              {"  "}
              {answerKey ? item.place : "mark ______  ____________________"}
            </text>
          )
        }
        return (
          <text key={item.letter} x={lineX} y={lineY}>
            {item.letter}. Pin {item.letter}
            {"  "}
            {answerKey
              ? `${item.coordinates}  ${item.place}`
              : "______ , ______"}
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
