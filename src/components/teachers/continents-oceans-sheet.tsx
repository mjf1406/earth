import { useId, useMemo } from "react"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_INK,
  WORKSHEET_LAND,
  WORKSHEET_OCEAN,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import type { ContinentModelId } from "@/lib/earth/continents"
import type { CountryFeature } from "@/lib/earth/countries"
import { OCEAN_IDS } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import {
  CONTINENT_TINT,
  colorForItem,
  continentBoundarySegments,
  continentsOceansLayout,
  countriesInGroup,
  labelingItems,
  oceanDividerLines,
  oceanFillRings,
  type ColorKeyMode,
  type LabelItem,
  type LabelStyle,
  type MapStyle,
} from "@/lib/teachers/continents-oceans"
import {
  drawWorksheetMap,
  equalEarthProjection,
  linePath,
  polygonPath,
  projectLonLat,
  wrapWorksheetText,
} from "@/lib/teachers/worksheet-map"
import { svgLandPaths } from "@/lib/teachers/svg-map"

const OUTLINE_FILL = "#ffffff"

export function ContinentsOceansSheet({
  page,
  land,
  lakes,
  countries,
  includeContinents,
  includeOceans,
  model,
  labels,
  wordBank,
  mapStyle = "filled",
  colorKey = "assigned",
  answerKey = false,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  countries: CountryFeature[]
  includeContinents: boolean
  includeOceans: boolean
  model: ContinentModelId
  labels: LabelStyle
  wordBank: boolean
  mapStyle?: MapStyle
  colorKey?: ColorKeyMode
  answerKey?: boolean
  preview?: boolean
}) {
  const outline = mapStyle === "outline"
  const layout = continentsOceansLayout(page, { outline })
  const projection = useMemo(
    () => equalEarthProjection(layout.map),
    [layout.map]
  )
  const drawing = useMemo(
    () => drawWorksheetMap(projection, land, lakes),
    [lakes, land, projection]
  )
  const items = useMemo(
    () =>
      labelingItems({
        includeContinents,
        includeOceans,
        model,
        countries,
        land,
        lakes,
      }),
    [countries, includeContinents, includeOceans, lakes, land, model]
  )
  const boundaries = useMemo(
    () =>
      includeContinents ? continentBoundarySegments(countries, model) : [],
    [countries, includeContinents, model]
  )
  const dividers = useMemo(
    () => (outline && includeOceans ? oceanDividerLines() : []),
    [includeOceans, outline]
  )
  const oceanRings = useMemo(
    () => (outline && includeOceans ? oceanFillRings() : null),
    [includeOceans, outline]
  )
  const clipId = useId().replace(/:/g, "")
  const showNumbers = answerKey || labels === "numbers"
  const names = items.map((item) => item.label)
  const oceanFill = outline ? OUTLINE_FILL : WORKSHEET_OCEAN
  const landFill = outline ? OUTLINE_FILL : WORKSHEET_LAND
  const iceFill = outline ? OUTLINE_FILL : WORKSHEET_ICE
  const coast = outline ? WORKSHEET_INK : WORKSHEET_COAST
  const fillAnswerOceans =
    answerKey && outline && includeOceans && oceanRings != null
  const fillAnswerContinents = answerKey && includeContinents

  return (
    <WorksheetFrame
      page={page}
      title="Continents and oceans"
      answerKey={answerKey}
      preview={preview}
      ariaLabel={
        answerKey
          ? "Continents and oceans answer key"
          : "Continents and oceans worksheet"
      }
    >
      <defs>
        <clipPath id={clipId}>
          <path d={drawing.sphere} />
        </clipPath>
      </defs>
      <path d={drawing.sphere} fill={oceanFill} />
      <g clipPath={`url(#${clipId})`}>
        {fillAnswerOceans
          ? OCEAN_IDS.flatMap((id) =>
              oceanRings[id].map((ring, index) => (
                <path
                  key={`ocean-${id}-${index}`}
                  d={polygonPath(projection, [ring])}
                  fill={
                    colorKey === "assigned"
                      ? colorForItem({
                          id,
                          kind: "ocean",
                          label: "",
                          number: 0,
                          anchor: { lat: 0, lon: 0 },
                        }).fill
                      : WORKSHEET_OCEAN
                  }
                  stroke="none"
                />
              ))
            )
          : null}
        {drawing.land.map((path, index) => (
          <path
            key={`land-${index}`}
            d={path.d}
            fill={path.ice ? iceFill : landFill}
            stroke={coast}
            strokeWidth="0.15"
          />
        ))}
        {outline && includeContinents
          ? items
              .filter((item) => item.kind === "continent")
              .flatMap((item) =>
                continentPaths(
                  countries,
                  model,
                  item,
                  projection,
                  fillAnswerContinents
                    ? answerContinentFill(item, colorKey)
                    : OUTLINE_FILL,
                  coast
                )
              )
          : null}
        {!outline && fillAnswerContinents
          ? items
              .filter((item) => item.kind === "continent")
              .flatMap((item) =>
                continentPaths(
                  countries,
                  model,
                  item,
                  projection,
                  CONTINENT_TINT[item.id as keyof typeof CONTINENT_TINT],
                  WORKSHEET_COAST
                )
              )
          : null}
        {drawing.lakes.map((path, index) => (
          <path
            key={`lake-${index}`}
            d={path.d}
            fill={oceanFill}
            stroke={coast}
            strokeWidth="0.12"
          />
        ))}
        {dividers.map((line, index) => (
          <path
            key={`ocean-divider-${index}`}
            d={linePath(projection, line)}
            fill="none"
            stroke={WORKSHEET_INK}
            strokeWidth="0.22"
          />
        ))}
        {boundaries.map((segment, index) => (
          <path
            key={`border-${index}`}
            d={linePath(projection, [
              [segment.a.lon, segment.a.lat],
              [segment.b.lon, segment.b.lat],
            ])}
            fill="none"
            stroke={WORKSHEET_INK}
            strokeWidth="0.28"
            strokeDasharray="1.1 0.7"
          />
        ))}
      </g>
      <path
        d={drawing.sphere}
        fill="none"
        stroke={WORKSHEET_INK}
        strokeWidth="0.3"
      />
      {showNumbers
        ? items.map((item) => (
            <NumberMarker key={item.id} item={item} projection={projection} />
          ))
        : null}
      {outline && layout.colorKeyTop != null ? (
        <ColorKey
          items={items}
          colorKey={colorKey}
          x={PAGE_MARGIN_MM}
          y={layout.colorKeyTop}
          width={page.widthMm - PAGE_MARGIN_MM * 2}
        />
      ) : null}
      <LabelList
        items={items}
        labels={labels}
        wordBank={wordBank}
        answerKey={answerKey}
        names={names}
        x={PAGE_MARGIN_MM}
        y={layout.listTop}
        width={page.widthMm - PAGE_MARGIN_MM * 2}
      />
    </WorksheetFrame>
  )
}

function answerContinentFill(item: LabelItem, colorKey: ColorKeyMode): string {
  if (colorKey === "assigned") return colorForItem(item).fill
  return CONTINENT_TINT[item.id as keyof typeof CONTINENT_TINT]
}

function continentPaths(
  countries: CountryFeature[],
  model: ContinentModelId,
  item: LabelItem,
  projection: ReturnType<typeof equalEarthProjection>,
  fill: string,
  stroke: string
) {
  return countriesInGroup(
    countries,
    model,
    item.id as Parameters<typeof countriesInGroup>[2]
  ).flatMap((country) =>
    svgLandPaths(projection, country.polygons).map((path, index) => (
      <path
        key={`${item.id}-${country.name}-${index}`}
        d={path.d}
        fill={fill}
        stroke={stroke}
        strokeWidth="0.12"
      />
    ))
  )
}

function NumberMarker({
  item,
  projection,
}: {
  item: LabelItem
  projection: ReturnType<typeof equalEarthProjection>
}) {
  const point = projectLonLat(projection, item.anchor.lon, item.anchor.lat)
  if (!point) return null
  return (
    <g>
      <circle
        cx={point.x}
        cy={point.y}
        r="2.2"
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.25"
      />
      <text
        x={point.x}
        y={point.y + 1.1}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.8"
        fontFamily="Oxanium, sans-serif"
      >
        {item.number}
      </text>
    </g>
  )
}

function ColorKey({
  items,
  colorKey,
  x,
  y,
  width,
}: {
  items: LabelItem[]
  colorKey: ColorKeyMode
  x: number
  y: number
  width: number
}) {
  const columns = 4
  const colWidth = width / columns
  return (
    <g
      fill={WORKSHEET_INK}
      fontFamily="Space Grotesk, sans-serif"
      fontSize="2.6"
    >
      <text x={x} y={y} fontFamily="Oxanium, sans-serif" fontSize="3.1">
        {colorKey === "assigned"
          ? "Color each place with this color."
          : "Choose a different color for each place. Write the color you used."}
      </text>
      {items.map((item, index) => (
        <text
          key={item.id}
          x={x + (index % columns) * colWidth}
          y={y + 5.4 + Math.floor(index / columns) * 4.2}
        >
          {item.label}:{" "}
          {colorKey === "assigned" ? colorForItem(item).name : "__________"}
        </text>
      ))}
    </g>
  )
}

function LabelList({
  items,
  labels,
  wordBank,
  answerKey,
  names,
  x,
  y,
  width,
}: {
  items: LabelItem[]
  labels: LabelStyle
  wordBank: boolean
  answerKey: boolean
  names: string[]
  x: number
  y: number
  width: number
}) {
  const columns = 3
  const colWidth = width / columns
  return (
    <g
      fill={WORKSHEET_INK}
      fontFamily="Space Grotesk, sans-serif"
      fontSize="2.8"
    >
      <text x={x} y={y} fontFamily="Oxanium, sans-serif" fontSize="3.1">
        {answerKey || labels === "numbers"
          ? "Write the name that matches each number."
          : "Write each name on the map."}
      </text>
      {answerKey || labels === "numbers"
        ? items.map((item, index) => (
            <text
              key={item.id}
              x={x + (index % columns) * colWidth}
              y={y + 6 + Math.floor(index / columns) * 4.4}
            >
              {item.number}. {answerKey ? item.label : "____________________"}
            </text>
          ))
        : null}
      {wordBank && !answerKey
        ? wrapWorksheetText(
            `Word bank: ${names.join(" · ")}`,
            Math.max(28, Math.floor(width / 1.7))
          ).map((line, index) => (
            <text key={line} x={x} y={y + 28 + index * 3.6}>
              {line}
            </text>
          ))
        : null}
    </g>
  )
}
