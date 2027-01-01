import { useMemo } from "react"

import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { WorksheetMapLayer } from "@/components/teachers/worksheet-map-layer"
import type { ContinentModelId } from "@/lib/earth/continents"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  HEMISPHERE_COLUMNS,
  hemisphereReachLabel,
  hemisphereSortLayout,
  hemisphereSortRows,
} from "@/lib/teachers/hemisphere-sort"
import {
  equalEarthProjection,
  linePath,
  meridianPoints,
  parallelPoints,
  type MapBox,
} from "@/lib/teachers/worksheet-map"

const NORTH = "#fde68a"
const SOUTH = "#bae6fd"
const EAST = "#bbf7d0"
const WEST = "#e9d5ff"

export function HemisphereSortSheet({
  page,
  land,
  lakes,
  model,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  model: ContinentModelId
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = hemisphereSortLayout(page)
  const rows = hemisphereSortRows(model)

  return (
    <WorksheetFrame
      page={page}
      title="Hemisphere sort"
      answerKey={answerKey}
      preview={preview}
      ariaLabel={
        answerKey ? "Hemisphere sort answer key" : "Hemisphere sort worksheet"
      }
    >
      <text
        x={PAGE_MARGIN_MM}
        y={layout.northSouth.y - 2.4}
        fill={WORKSHEET_INK}
        fontSize="2.8"
        fontFamily="Space Grotesk, sans-serif"
      >
        Shade the Northern and Southern Hemispheres. Then shade the Eastern and
        Western Hemispheres.
      </text>
      <HemisphereMap
        box={layout.northSouth}
        land={land}
        lakes={lakes}
        split="equator"
        answerKey={answerKey}
        caption="North and south"
      />
      <HemisphereMap
        box={layout.eastWest}
        land={land}
        lakes={lakes}
        split="meridian"
        answerKey={answerKey}
        caption="East and west"
      />
      <SortTable
        rows={rows}
        answerKey={answerKey}
        x={PAGE_MARGIN_MM}
        y={layout.tableTop}
        width={page.widthMm - PAGE_MARGIN_MM * 2}
      />
    </WorksheetFrame>
  )
}

function HemisphereMap({
  box,
  land,
  lakes,
  split,
  answerKey,
  caption,
}: {
  box: MapBox
  land: LandPolygon[]
  lakes: LandPolygon[]
  split: "equator" | "meridian"
  answerKey: boolean
  caption: string
}) {
  const projection = useMemo(() => equalEarthProjection(box), [box])
  return (
    <g>
      <WorksheetMapLayer
        box={box}
        projection={projection}
        land={land}
        lakes={lakes}
      />
      {answerKey ? <HemisphereShade box={box} split={split} /> : null}
      <path
        d={
          split === "equator"
            ? linePath(projection, parallelPoints(0))
            : linePath(projection, meridianPoints(0))
        }
        fill="none"
        stroke={WORKSHEET_INK}
        strokeWidth="0.45"
      />
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill="none"
        stroke={WORKSHEET_INK}
        strokeWidth="0.3"
      />
      <text
        x={box.x + box.width / 2}
        y={box.y + box.height + 4}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.6"
        fontFamily="Oxanium, sans-serif"
      >
        {caption}
      </text>
    </g>
  )
}

function HemisphereShade({
  box,
  split,
}: {
  box: MapBox
  split: "equator" | "meridian"
}) {
  if (split === "equator") {
    return (
      <g opacity="0.35">
        <rect
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height / 2}
          fill={NORTH}
        />
        <rect
          x={box.x}
          y={box.y + box.height / 2}
          width={box.width}
          height={box.height / 2}
          fill={SOUTH}
        />
      </g>
    )
  }
  return (
    <g opacity="0.35">
      <rect
        x={box.x}
        y={box.y}
        width={box.width / 2}
        height={box.height}
        fill={WEST}
      />
      <rect
        x={box.x + box.width / 2}
        y={box.y}
        width={box.width / 2}
        height={box.height}
        fill={EAST}
      />
    </g>
  )
}

function SortTable({
  rows,
  answerKey,
  x,
  y,
  width,
}: {
  rows: ReturnType<typeof hemisphereSortRows>
  answerKey: boolean
  x: number
  y: number
  width: number
}) {
  const nameWidth = width * 0.32
  const colWidth = (width - nameWidth) / 4
  const rowHeight = 6.2
  return (
    <g fill={WORKSHEET_INK} fontFamily="Space Grotesk, sans-serif">
      <text x={x} y={y} fontFamily="Oxanium, sans-serif" fontSize="3.1">
        For each continent, write yes, a little, or no.
      </text>
      {HEMISPHERE_COLUMNS.map((column, index) => (
        <text
          key={column}
          x={x + nameWidth + colWidth * index + colWidth / 2}
          y={y + 6}
          textAnchor="middle"
          fontSize="2.5"
          fontFamily="Oxanium, sans-serif"
        >
          {column}
        </text>
      ))}
      {rows.map((row, rowIndex) => {
        const rowY = y + 12 + rowIndex * rowHeight
        return (
          <g key={row.id}>
            <text x={x} y={rowY} fontSize="2.6">
              {row.label}
            </text>
            {HEMISPHERE_COLUMNS.map((column, index) => (
              <text
                key={column}
                x={x + nameWidth + colWidth * index + colWidth / 2}
                y={rowY}
                textAnchor="middle"
                fontSize="2.5"
              >
                {answerKey ? hemisphereReachLabel(row[column]) : "________"}
              </text>
            ))}
          </g>
        )
      })}
    </g>
  )
}
