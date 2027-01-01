import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { WorksheetGridMap } from "@/components/teachers/worksheet-grid-map"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  digThroughLayout,
  type DigThroughSheet as DigSheet,
} from "@/lib/teachers/dig-through-the-earth"
import { projectLonLat } from "@/lib/teachers/worksheet-map"

export function DigThroughTheEarthSheet({
  page,
  land,
  lakes,
  sheet,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  sheet: DigSheet
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = digThroughLayout(page)

  return (
    <WorksheetFrame
      page={page}
      title="Dig through the Earth"
      answerKey={answerKey}
      preview={preview}
      sheetNote={`Sheet #${sheet.seed}`}
      ariaLabel={
        answerKey
          ? "Dig through the Earth answer key"
          : "Dig through the Earth worksheet"
      }
    >
      <WorksheetGridMap box={layout.map} land={land} lakes={lakes}>
        {(projection) =>
          sheet.pairs.map((pair) => {
            const start = projectLonLat(
              projection,
              pair.start.lon,
              pair.start.lat
            )
            const opposite = projectLonLat(
              projection,
              pair.opposite.lon,
              pair.opposite.lat
            )
            return (
              <g key={pair.letter}>
                {start ? (
                  <Pin x={start.x} y={start.y} label={pair.letter} />
                ) : null}
                {answerKey && opposite ? (
                  <Pin
                    x={opposite.x}
                    y={opposite.y}
                    label={`${pair.letter}'`}
                  />
                ) : null}
              </g>
            )
          })
        }
      </WorksheetGridMap>
      <g
        fill={WORKSHEET_INK}
        fontFamily="Space Grotesk, sans-serif"
        fontSize="2.5"
      >
        <text
          x={PAGE_MARGIN_MM}
          y={layout.listTop}
          fontFamily="Oxanium, sans-serif"
          fontSize="3.1"
        >
          Swap north and south. Take the longitude from 180° and swap east and
          west. Plot the opposite point and name it.
        </text>
        {sheet.pairs.map((pair, index) => {
          const column = index < 3 ? 0 : 1
          const row = index % 3
          return (
            <text
              key={pair.letter}
              x={PAGE_MARGIN_MM + column * 130}
              y={layout.listTop + 6 + row * 4.4}
            >
              {pair.letter}. {pair.startCoordinates} {pair.startPlace}
              {"  "}
              {answerKey
                ? `${pair.oppositeCoordinates}  ${pair.oppositePlace}`
                : "______ , ______   ______________"}
            </text>
          )
        })}
      </g>
    </WorksheetFrame>
  )
}

function Pin({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="2.2"
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.25"
      />
      <text
        x={x}
        y={y + 1}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.3"
        fontFamily="Oxanium, sans-serif"
      >
        {label}
      </text>
    </g>
  )
}
