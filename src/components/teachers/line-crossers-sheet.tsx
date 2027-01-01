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
  CROSSER_LINE_LABELS,
  crosserLinePoints,
  lineCrosserItems,
  lineCrossersLayout,
  type CrosserLineId,
} from "@/lib/teachers/line-crossers"
import {
  equirectangularProjection,
  linePath,
} from "@/lib/teachers/worksheet-map"

export function LineCrossersSheet({
  page,
  land,
  lakes,
  line,
  model,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  line: CrosserLineId
  model: ContinentModelId
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = lineCrossersLayout(page)
  const projection = useMemo(
    () => equirectangularProjection(layout.map),
    [layout.map]
  )
  const items = lineCrosserItems(line, model)
  const direction =
    line === "prime-meridian"
      ? "Start at the North Pole and go south."
      : "Start at 180° and go east."

  return (
    <WorksheetFrame
      page={page}
      title="Line crossers"
      answerKey={answerKey}
      preview={preview}
      ariaLabel={
        answerKey ? "Line crossers answer key" : "Line crossers worksheet"
      }
    >
      <WorksheetMapLayer
        box={layout.map}
        projection={projection}
        land={land}
        lakes={lakes}
      />
      <path
        d={linePath(projection, crosserLinePoints(line))}
        fill="none"
        stroke="#9f1239"
        strokeWidth="0.7"
      />
      <rect
        x={layout.map.x}
        y={layout.map.y}
        width={layout.map.width}
        height={layout.map.height}
        fill="none"
        stroke={WORKSHEET_INK}
        strokeWidth="0.3"
      />
      <g fill={WORKSHEET_INK} fontFamily="Space Grotesk, sans-serif">
        <text
          x={PAGE_MARGIN_MM}
          y={layout.listTop}
          fontFamily="Oxanium, sans-serif"
          fontSize="3.1"
        >
          Trace the {CROSSER_LINE_LABELS[line]}. {direction} Write each
          continent or ocean in order.
        </text>
        {items.map((item, index) => {
          const column = index < 6 ? 0 : 1
          const row = index < 6 ? index : index - 6
          return (
            <text
              key={item.number}
              x={PAGE_MARGIN_MM + column * 120}
              y={layout.listTop + 6 + row * 4.4}
              fontSize="2.7"
            >
              {item.number}.{" "}
              {answerKey ? item.label : "________________________"}
            </text>
          )
        })}
      </g>
    </WorksheetFrame>
  )
}
