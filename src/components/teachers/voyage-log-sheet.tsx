import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { WorksheetGridMap } from "@/components/teachers/worksheet-grid-map"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  voyageLogLayout,
  type VoyageLogSheet as VoyageSheet,
} from "@/lib/teachers/voyage-log"
import { projectLonLat } from "@/lib/teachers/worksheet-map"

const ROUTE = "#9f1239"

export function VoyageLogSheet({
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
  sheet: VoyageSheet
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = voyageLogLayout(page)

  return (
    <WorksheetFrame
      page={page}
      title="Voyage log"
      answerKey={answerKey}
      preview={preview}
      sheetNote={`Sheet #${sheet.seed}`}
      ariaLabel={answerKey ? "Voyage log answer key" : "Voyage log worksheet"}
    >
      <WorksheetGridMap box={layout.map} land={land} lakes={lakes}>
        {(projection) =>
          sheet.voyages.map((voyage, voyageIndex) => (
            <g key={voyage.name}>
              {answerKey
                ? voyage.legs.map((leg, index) => {
                    const from = projectLonLat(
                      projection,
                      leg.from.point.lon,
                      leg.from.point.lat
                    )
                    const to = projectLonLat(
                      projection,
                      leg.to.point.lon,
                      leg.to.point.lat
                    )
                    if (!from || !to) return null
                    return (
                      <line
                        key={`${voyage.name}-leg-${index}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke={ROUTE}
                        strokeWidth="0.45"
                      />
                    )
                  })
                : null}
              {voyage.stops.map((stop, index) => {
                if (!answerKey && index !== 0) return null
                const point = projectLonLat(
                  projection,
                  stop.point.lon,
                  stop.point.lat
                )
                if (!point) return null
                const label =
                  index === 0
                    ? `V${voyageIndex + 1}`
                    : `${voyageIndex + 1}${index}`
                return (
                  <g key={`${voyage.name}-stop-${index}`}>
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="2.3"
                      fill="#ffffff"
                      stroke={WORKSHEET_INK}
                      strokeWidth="0.25"
                    />
                    <text
                      x={point.x}
                      y={point.y + 1}
                      textAnchor="middle"
                      fill={WORKSHEET_INK}
                      fontSize="2.2"
                      fontFamily="Oxanium, sans-serif"
                    >
                      {label}
                    </text>
                  </g>
                )
              })}
            </g>
          ))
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
          Start at each marked point. Follow the moves. Write the coordinates
          and the continent or ocean.
        </text>
        {sheet.voyages.map((voyage, voyageIndex) => {
          const x = PAGE_MARGIN_MM + voyageIndex * 130
          return (
            <g key={voyage.name}>
              <text
                x={x}
                y={layout.listTop + 5.5}
                fontFamily="Oxanium, sans-serif"
                fontSize="2.8"
              >
                {`${voyage.name}. Start ${voyage.stops[0]?.coordinates} (V${voyageIndex + 1})`}
              </text>
              {voyage.legs.map((leg, index) => (
                <text
                  key={`${voyage.name}-${index}`}
                  x={x}
                  y={layout.listTop + 10 + index * 4.2}
                >
                  {index + 1}. {leg.instruction}
                  {"  "}
                  {answerKey
                    ? `${leg.to.coordinates}  ${leg.to.place}`
                    : "______ , ______   ______________"}
                </text>
              ))}
            </g>
          )
        })}
      </g>
    </WorksheetFrame>
  )
}
