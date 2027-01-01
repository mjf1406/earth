import { useId, useMemo } from "react"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_INK,
  WORKSHEET_LAND,
  WORKSHEET_OCEAN,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import type { NamedLineId } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import { PRINT_LINES } from "@/lib/earth/paper-globe/print-lines"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  imaginaryLinesLayout,
  linePoints,
  mapCenterLon,
  placeLineMarkers,
  type LabelStyle,
  type MapCenter,
} from "@/lib/teachers/imaginary-lines"
import {
  drawWorksheetMap,
  equirectangularProjection,
  linePath,
  wrapWorksheetText,
} from "@/lib/teachers/worksheet-map"

export function ImaginaryLinesSheet({
  page,
  land,
  lakes,
  visibleLineIds,
  labels,
  wordBank,
  center,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  visibleLineIds: readonly NamedLineId[]
  labels: LabelStyle
  wordBank: boolean
  center: MapCenter
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = imaginaryLinesLayout(page)
  const projection = useMemo(
    () => equirectangularProjection(layout.map, mapCenterLon(center)),
    [center, layout.map]
  )
  const drawing = useMemo(
    () => drawWorksheetMap(projection, land, lakes),
    [lakes, land, projection]
  )
  const visible = answerKey
    ? PRINT_LINES.map((line) => line.id)
    : visibleLineIds
  const printed = PRINT_LINES.filter((line) => visible.includes(line.id))
  const hidden = answerKey
    ? []
    : PRINT_LINES.filter((line) => !visible.includes(line.id))
  const markers = useMemo(
    () => placeLineMarkers(layout.map, center, visible),
    [center, layout.map, visible]
  )
  const clipId = useId().replace(/:/g, "")
  const showNumbers = answerKey || labels === "numbers"

  return (
    <WorksheetFrame
      page={page}
      title="Imaginary lines"
      answerKey={answerKey}
      preview={preview}
      ariaLabel={
        answerKey ? "Imaginary lines answer key" : "Imaginary lines worksheet"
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
        {printed.map((line) => (
          <path
            key={line.id}
            d={linePath(projection, linePoints(line))}
            fill="none"
            stroke={line.color}
            strokeWidth={line.width}
            strokeDasharray={line.dash ?? undefined}
          />
        ))}
      </g>
      {showNumbers
        ? markers.map((marker) => (
            <g key={marker.lineId}>
              <circle
                cx={marker.point.x}
                cy={marker.point.y}
                r="2.2"
                fill="#ffffff"
                stroke={WORKSHEET_INK}
                strokeWidth="0.25"
              />
              <text
                x={marker.point.x}
                y={marker.point.y + 1.1}
                textAnchor="middle"
                fill={WORKSHEET_INK}
                fontSize="2.8"
                fontFamily="Oxanium, sans-serif"
              >
                {marker.number}
              </text>
            </g>
          ))
        : null}
      <g
        fill={WORKSHEET_INK}
        fontFamily="Space Grotesk, sans-serif"
        fontSize="2.8"
      >
        <text
          x={PAGE_MARGIN_MM}
          y={layout.listTop}
          fontFamily="Oxanium, sans-serif"
          fontSize="3.1"
        >
          {answerKey || labels === "numbers"
            ? "Write the name that matches each number."
            : "Write each name next to its line."}
        </text>
        {answerKey || labels === "numbers" ? (
          printed.map((line, index) => (
            <text
              key={line.id}
              x={PAGE_MARGIN_MM + (index % 2) * 120}
              y={layout.listTop + 6 + Math.floor(index / 2) * 4.4}
            >
              {line.number}.{" "}
              {answerKey ? line.label : "________________________"}
            </text>
          ))
        ) : (
          <text x={PAGE_MARGIN_MM} y={layout.listTop + 6}>
            {printed.map((line) => line.label).join(" · ")}
          </text>
        )}
        {hidden.length > 0 ? (
          <text x={PAGE_MARGIN_MM} y={layout.listTop + 26}>
            Draw and label: {hidden.map((line) => line.label).join(" · ")}
          </text>
        ) : null}
        {wordBank && !answerKey
          ? wrapWorksheetText(
              `Word bank: ${PRINT_LINES.map((line) => line.label).join(" · ")}`,
              Math.max(
                28,
                Math.floor((page.widthMm - PAGE_MARGIN_MM * 2) / 1.7)
              )
            ).map((line, index) => (
              <text
                key={line}
                x={PAGE_MARGIN_MM}
                y={layout.listTop + 32 + index * 3.6}
              >
                {line}
              </text>
            ))
          : null}
      </g>
    </WorksheetFrame>
  )
}
