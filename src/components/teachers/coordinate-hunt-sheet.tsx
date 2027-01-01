import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { WorksheetGridMap } from "@/components/teachers/worksheet-grid-map"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  coordinateHuntLayout,
  type CoordinateHuntSheet,
  type HuntItem,
} from "@/lib/teachers/coordinate-hunt"
import { projectLonLat } from "@/lib/teachers/worksheet-map"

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
      <WorksheetGridMap box={layout.map} land={land} lakes={lakes}>
        {(projection) =>
          hunt.items.map((item) => {
            const showPin = answerKey || item.task === "read"
            if (!showPin) return null
            return (
              <HuntPin key={item.letter} item={item} projection={projection} />
            )
          })
        }
      </WorksheetGridMap>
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
  projection: Parameters<typeof projectLonLat>[0]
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
