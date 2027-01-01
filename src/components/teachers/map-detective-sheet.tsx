import { useMemo } from "react"

import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { WorksheetMapLayer } from "@/components/teachers/worksheet-map-layer"
import type { CountryFeature } from "@/lib/earth/countries"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  DETECTIVE_COMPARE_LABELS,
  detectiveAnswers,
  detectivePieces,
  detectiveProjection,
  mapDetectiveLayout,
  piecePaths,
  type DetectiveCompareId,
} from "@/lib/teachers/map-detective"
import { wrapWorksheetText, type MapBox } from "@/lib/teachers/worksheet-map"
import type { UnitSystem } from "@/lib/units"

const AFRICA = "#f59e0b"
const GREENLAND = "#38bdf8"

export function MapDetectiveSheet({
  page,
  land,
  lakes,
  countries,
  compare,
  units,
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  countries: CountryFeature[]
  compare: DetectiveCompareId
  units: UnitSystem
  answerKey?: boolean
  preview?: boolean
}) {
  const layout = mapDetectiveLayout(page)
  const pieces = useMemo(() => detectivePieces(countries), [countries])
  const answers = detectiveAnswers(compare, units)
  const compareName = DETECTIVE_COMPARE_LABELS[compare]

  return (
    <WorksheetFrame
      page={page}
      title="Map detective"
      answerKey={answerKey}
      preview={preview}
      ariaLabel={
        answerKey ? "Map detective answer key" : "Map detective worksheet"
      }
    >
      <DetectiveMap
        box={layout.mercator}
        land={land}
        lakes={lakes}
        pieces={pieces}
        projectionId="mercator"
        caption="Mercator"
      />
      <DetectiveMap
        box={layout.compare}
        land={land}
        lakes={lakes}
        pieces={pieces}
        projectionId={compare}
        caption={compareName}
      />
      <QuestionList
        x={PAGE_MARGIN_MM}
        y={layout.questionsTop}
        width={page.widthMm - PAGE_MARGIN_MM * 2}
        compareName={compareName}
        answers={answers}
        answerKey={answerKey}
      />
    </WorksheetFrame>
  )
}

function DetectiveMap({
  box,
  land,
  lakes,
  pieces,
  projectionId,
  caption,
}: {
  box: MapBox
  land: LandPolygon[]
  lakes: LandPolygon[]
  pieces: ReturnType<typeof detectivePieces>
  projectionId: "mercator" | DetectiveCompareId
  caption: string
}) {
  const projection = useMemo(
    () => detectiveProjection(projectionId, box),
    [box, projectionId]
  )
  const africa = useMemo(
    () => piecePaths(pieces.africa, projection),
    [pieces.africa, projection]
  )
  const greenland = useMemo(
    () => piecePaths(pieces.greenland, projection),
    [pieces.greenland, projection]
  )
  return (
    <g>
      <WorksheetMapLayer
        box={box}
        projection={projection}
        land={land}
        lakes={lakes}
      />
      {africa.map((d, index) => (
        <path key={`africa-${index}`} d={d} fill={AFRICA} stroke="none" />
      ))}
      {greenland.map((d, index) => (
        <path key={`greenland-${index}`} d={d} fill={GREENLAND} stroke="none" />
      ))}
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
        y={box.y - 1.6}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.8"
        fontFamily="Oxanium, sans-serif"
      >
        {caption}
      </text>
    </g>
  )
}

function QuestionList({
  x,
  y,
  width,
  compareName,
  answers,
  answerKey,
}: {
  x: number
  y: number
  width: number
  compareName: string
  answers: ReturnType<typeof detectiveAnswers>
  answerKey: boolean
}) {
  const maxChars = Math.max(36, Math.floor(width / 1.7))
  const lines = [
    `Africa is ${answers.africaArea}. Greenland is ${answers.greenlandArea}.`,
    "1. On the Mercator map, which looks bigger, Greenland or Africa?",
    answerKey ? answers.mercatorLooks : "________________________________",
    `2. On the ${compareName} map, which looks bigger?`,
    answerKey ? answers.compareLooks : "________________________________",
    "3. Which is really bigger?",
    answerKey ? answers.reallyBigger : "________________________________",
    "4. What does the Mercator map keep?",
    ...(answerKey
      ? wrapWorksheetText(answers.mercatorKeeps, maxChars)
      : ["________________________________"]),
    "5. What does the Mercator map change?",
    ...(answerKey
      ? wrapWorksheetText(answers.mercatorChanges, maxChars)
      : ["________________________________"]),
    `6. What does the ${compareName} map keep?`,
    ...(answerKey
      ? wrapWorksheetText(answers.compareKeeps, maxChars)
      : ["________________________________"]),
    `7. What does the ${compareName} map change?`,
    ...(answerKey
      ? wrapWorksheetText(answers.compareChanges, maxChars)
      : ["________________________________"]),
  ]
  return (
    <g
      fill={WORKSHEET_INK}
      fontFamily="Space Grotesk, sans-serif"
      fontSize="2.5"
    >
      {lines.map((line, index) => (
        <text key={`${index}-${line}`} x={x} y={y + index * 3.3}>
          {line}
        </text>
      ))}
    </g>
  )
}
