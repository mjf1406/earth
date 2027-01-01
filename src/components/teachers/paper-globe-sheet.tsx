import { useId } from "react"

import { WorksheetBrand } from "@/components/teachers/worksheet-brand"
import { BY_NC_ATTRIBUTION } from "@/lib/export/license"
import type { NamedLineId } from "@/lib/earth/geo-math"
import type { PaperGlobeDrawing } from "@/lib/earth/paper-globe/drawing"
import {
  LABEL_LIST_MM,
  PAGE_MARGIN_MM,
  scaleBar,
} from "@/lib/earth/paper-globe/page-size"
import { PRINT_LINES } from "@/lib/earth/paper-globe/print-lines"
import { WORKSHEET_BRAND_WIDTH_MM } from "@/lib/teachers/worksheet-brand"
import type { UnitSystem } from "@/lib/units"

export type LabelStyle = "numbers" | "write"

const LAND = "#d7efc8"
const ICE = "#eef7fb"
const OCEAN = "#d7eef8"
const INK = "#1f2933"

export function PaperGlobeSheet({
  drawing,
  labels,
  visibleLineIds,
  units,
  answerKey = false,
  preview = false,
}: {
  drawing: PaperGlobeDrawing
  labels: LabelStyle
  visibleLineIds: readonly NamedLineId[]
  units: UnitSystem
  answerKey?: boolean
  preview?: boolean
}) {
  const { page } = drawing.fitted
  const bar = scaleBar(units)
  const visible = new Set(
    answerKey ? PRINT_LINES.map((line) => line.id) : visibleLineIds
  )
  const printedLines = PRINT_LINES.filter((line) => visible.has(line.id))
  const hiddenLines = answerKey
    ? []
    : PRINT_LINES.filter((line) => !visible.has(line.id))
  const markers = answerKey ? drawing.answerMarkers : drawing.markers
  const showNumbers = answerKey || labels === "numbers"
  const listTop = page.heightMm - PAGE_MARGIN_MM - LABEL_LIST_MM + 4
  const clipPrefix = useId().replace(/:/g, "")
  const drawCopy =
    hiddenLines.length > 0
      ? `Draw and label: ${hiddenLines.map((line) => line.label).join(" · ")}`
      : null

  return (
    <svg
      className="paper-globe-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label={
        answerKey ? "Paper globe answer key" : "Paper globe worksheet"
      }
    >
      <rect width={page.widthMm} height={page.heightMm} fill="#ffffff" />
      <text
        x={PAGE_MARGIN_MM}
        y={PAGE_MARGIN_MM + 5}
        fill={INK}
        fontSize="5"
        fontFamily="Oxanium, sans-serif"
      >
        {answerKey ? "Paper globe answer key" : "Paper globe"}
      </text>
      <text
        x={PAGE_MARGIN_MM}
        y={PAGE_MARGIN_MM + 11}
        fill={INK}
        fontSize="3.2"
        fontFamily="Space Grotesk, sans-serif"
      >
        Name ____________________ Date ____________
      </text>
      <WorksheetBrand
        x={page.widthMm - PAGE_MARGIN_MM - WORKSHEET_BRAND_WIDTH_MM}
        y={PAGE_MARGIN_MM}
      />

      {drawing.faces.map((face) => {
        const clipId = `${clipPrefix}-face-${face.faceIndex}`
        return (
          <g key={face.faceIndex}>
            <clipPath id={clipId}>
              <path d={face.outline} />
            </clipPath>
            <path d={face.outline} fill={OCEAN} />
            <g clipPath={`url(#${clipId})`}>
              {face.land.map((path, index) => (
                <path
                  key={`land-${index}`}
                  d={path.d}
                  fill={path.ice ? ICE : LAND}
                  stroke="#3f6b3a"
                  strokeWidth="0.15"
                />
              ))}
              {face.lakes.map((path, index) => (
                <path
                  key={`lake-${index}`}
                  d={path}
                  fill={OCEAN}
                  stroke="#3f6b3a"
                  strokeWidth="0.12"
                />
              ))}
              {PRINT_LINES.map((line) => {
                if (!visible.has(line.id)) return null
                const drawn = face.lines.find((item) => item.id === line.id)
                if (!drawn?.d) return null
                return (
                  <path
                    key={line.id}
                    d={drawn.d}
                    fill="none"
                    stroke={line.color}
                    strokeWidth={line.width}
                    strokeDasharray={line.dash ?? undefined}
                  />
                )
              })}
            </g>
            {face.edges.map((edge, index) => (
              <line
                key={`${face.faceIndex}-${index}`}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={INK}
                strokeWidth="0.28"
                strokeDasharray={edge.fold ? "1.2 0.8" : undefined}
              />
            ))}
          </g>
        )
      })}

      {drawing.tabs.map((tab, index) => (
        <path
          key={`tab-${index}`}
          d={tab}
          fill="#f3f4f6"
          stroke={INK}
          strokeWidth="0.25"
        />
      ))}

      {showNumbers
        ? markers
            .filter((marker) => visible.has(marker.lineId))
            .map((marker) => (
              <g key={marker.lineId}>
                <circle
                  cx={marker.point.x}
                  cy={marker.point.y}
                  r="2.1"
                  fill="#ffffff"
                  stroke={INK}
                  strokeWidth="0.25"
                />
                <text
                  x={marker.point.x}
                  y={marker.point.y + 1.1}
                  textAnchor="middle"
                  fill={INK}
                  fontSize="3"
                  fontFamily="Oxanium, sans-serif"
                >
                  {marker.number}
                </text>
              </g>
            ))
        : null}

      <g fill={INK} fontFamily="Space Grotesk, sans-serif" fontSize="3">
        {answerKey || labels === "numbers" ? (
          <>
            {(answerKey ? PRINT_LINES : printedLines).map((line, index) => (
              <text
                key={line.id}
                x={PAGE_MARGIN_MM + (index % 2) * 90}
                y={listTop + Math.floor(index / 2) * 5}
              >
                {line.number}.{" "}
                {answerKey ? line.label : "________________________"}
              </text>
            ))}
            {drawCopy ? (
              <text
                x={PAGE_MARGIN_MM}
                y={
                  listTop +
                  Math.ceil(
                    (answerKey ? PRINT_LINES : printedLines).length / 2
                  ) *
                    5
                }
              >
                {drawCopy}
              </text>
            ) : null}
          </>
        ) : (
          <>
            <text x={PAGE_MARGIN_MM} y={listTop}>
              Write each name on the globe:
            </text>
            <text x={PAGE_MARGIN_MM} y={listTop + 6}>
              {printedLines.length > 0
                ? printedLines.map((line) => line.label).join(" · ")
                : "No lines are printed."}
            </text>
            {drawCopy ? (
              <text x={PAGE_MARGIN_MM} y={listTop + 12}>
                {drawCopy}
              </text>
            ) : null}
          </>
        )}
        <text x={PAGE_MARGIN_MM} y={page.heightMm - PAGE_MARGIN_MM - 8}>
          Cut the solid lines. Fold the dashed lines. Glue each tab under the
          matching edge.
          {hiddenLines.length > 0
            ? " Draw the missing lines and label them."
            : ""}
        </text>
        <text x={PAGE_MARGIN_MM} y={page.heightMm - PAGE_MARGIN_MM - 3.5}>
          {BY_NC_ATTRIBUTION}
        </text>
      </g>

      <g
        transform={`translate(${page.widthMm - PAGE_MARGIN_MM - bar.lengthMm} ${page.heightMm - PAGE_MARGIN_MM - 6})`}
      >
        <line
          x1="0"
          y1="0"
          x2={bar.lengthMm}
          y2="0"
          stroke={INK}
          strokeWidth="0.3"
        />
        <line x1="0" y1="-1.5" x2="0" y2="1.5" stroke={INK} strokeWidth="0.3" />
        <line
          x1={bar.lengthMm}
          y1="-1.5"
          x2={bar.lengthMm}
          y2="1.5"
          stroke={INK}
          strokeWidth="0.3"
        />
        <text
          x={bar.lengthMm / 2}
          y="-2"
          textAnchor="middle"
          fill={INK}
          fontSize="2.6"
          fontFamily="Space Grotesk, sans-serif"
        >
          {bar.label}
        </text>
      </g>
    </svg>
  )
}
