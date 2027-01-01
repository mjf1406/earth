import { useId } from "react"
import type { GeoProjection } from "d3-geo"

import {
  WORKSHEET_COAST,
  WORKSHEET_ICE,
  WORKSHEET_INK,
  WORKSHEET_OCEAN,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import {
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
} from "@/lib/earth/earth-style"
import type { LandPolygon } from "@/lib/earth/land"
import {
  cornerLabels,
  floorTiles,
  labelCardSize,
  meridianSegment,
  overviewBox,
  overviewProjection,
  parallelSegment,
  tileContainsLatitude,
  tileContainsLongitude,
  tileMapBox,
  tileProjection,
  tileRangeLabel,
  type FloorGrid,
  type FloorLabelCard,
  type FloorTile,
  type MapBox,
} from "@/lib/teachers/floor-map"
import { svgLandPaths, svgLinePath } from "@/lib/teachers/svg-map"
import type { PageSize } from "@/lib/teachers/page-size"

const GRID = "#64748b"
const CUT = "#1f2933"

export function FloorMapDrawing({
  box,
  projection,
  land,
  lakes,
  colored,
}: {
  box: MapBox
  projection: GeoProjection
  land: LandPolygon[]
  lakes: LandPolygon[]
  colored: boolean
}) {
  const clipId = useId().replace(/:/g, "")
  const landPaths = svgLandPaths(projection, land)
  const lakePaths = svgLandPaths(projection, lakes, false)
  const ocean = colored ? EARTH_OCEAN : WORKSHEET_OCEAN
  const landFill = colored ? EARTH_LAND : "#ffffff"
  const iceFill = colored ? EARTH_ICE : WORKSHEET_ICE
  const coast = colored ? EARTH_COAST : WORKSHEET_COAST
  const iceCoast = colored ? EARTH_ICE_COAST : WORKSHEET_COAST

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <rect x={box.x} y={box.y} width={box.width} height={box.height} />
        </clipPath>
      </defs>
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill={colored ? ocean : WORKSHEET_OCEAN}
        stroke={CUT}
        strokeWidth="0.4"
      />
      <g clipPath={`url(#${clipId})`}>
        {landPaths.map((path, index) => (
          <path
            key={`land-${index}`}
            d={path.d}
            fill={path.ice ? iceFill : landFill}
            stroke={path.ice ? iceCoast : coast}
            strokeWidth="0.22"
          />
        ))}
        {lakePaths.map((path, index) => (
          <path
            key={`lake-${index}`}
            d={path.d}
            fill={ocean}
            stroke={coast}
            strokeWidth="0.12"
          />
        ))}
      </g>
    </>
  )
}

function TileMarks({
  tile,
  box,
  projection,
}: {
  tile: FloorTile
  box: MapBox
  projection: GeoProjection
}) {
  const equator = tileContainsLatitude(tile, 0)
    ? svgLinePath(projection, parallelSegment(tile, 0))
    : ""
  const meridian = tileContainsLongitude(tile, 0)
    ? svgLinePath(projection, meridianSegment(tile, 0))
    : ""
  const northX = box.x + box.width / 2
  const northY = box.y + 8

  return (
    <>
      {equator ? (
        <path
          d={equator}
          fill="none"
          stroke={WORKSHEET_INK}
          strokeWidth="0.35"
          strokeDasharray="1.6 1.2"
        />
      ) : null}
      {meridian ? (
        <path
          d={meridian}
          fill="none"
          stroke={WORKSHEET_INK}
          strokeWidth="0.35"
          strokeDasharray="1.6 1.2"
        />
      ) : null}
      {cornerLabels(tile).map((corner) => {
        const point = projection([corner.lon, corner.lat])
        if (!point) return null
        return (
          <text
            key={`${corner.lon}-${corner.lat}`}
            x={point[0] + corner.dx}
            y={point[1] + corner.dy}
            textAnchor={corner.anchor}
            fill={WORKSHEET_INK}
            fontSize="2.6"
            fontFamily="Space Grotesk, sans-serif"
          >
            {corner.text}
          </text>
        )
      })}
      <polygon
        points={`${northX},${northY - 4} ${northX - 2.2},${northY + 1.4} ${northX + 2.2},${northY + 1.4}`}
        fill={WORKSHEET_INK}
      />
      <text
        x={northX}
        y={northY + 5}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.4"
        fontFamily="Oxanium, sans-serif"
      >
        N
      </text>
    </>
  )
}

export function FloorMapTileSheet({
  page,
  grid,
  tile,
  land,
  lakes,
  colored,
  preview = false,
}: {
  page: PageSize
  grid: FloorGrid
  tile: FloorTile
  land: LandPolygon[]
  lakes: LandPolygon[]
  colored: boolean
  preview?: boolean
}) {
  const box = tileMapBox(page, grid)
  const projection = tileProjection(tile, box)
  return (
    <WorksheetFrame
      page={page}
      title="Giant floor map"
      preview={preview}
      sheetNote={tileRangeLabel(tile)}
      ariaLabel={`Floor map tile ${tileRangeLabel(tile)}`}
    >
      <FloorMapDrawing
        box={box}
        projection={projection}
        land={land}
        lakes={lakes}
        colored={colored}
      />
      <TileMarks tile={tile} box={box} projection={projection} />
      <text
        x={box.x}
        y={box.y + box.height + 5}
        fill={WORKSHEET_INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        Color the land and water, cut on the border, and place this tile by its
        coordinates.
      </text>
    </WorksheetFrame>
  )
}

function LabelCard({
  card,
}: {
  card: FloorLabelCard & { x: number; y: number }
}) {
  const size = labelCardSize()
  return (
    <g>
      <rect
        x={card.x}
        y={card.y}
        width={size.width}
        height={size.height}
        fill="#ffffff"
        stroke={CUT}
        strokeWidth="0.3"
        strokeDasharray="1.4 1"
      />
      <text
        x={card.x + size.width / 2}
        y={card.y + size.height / 2 + 1.2}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="3.4"
        fontFamily="Oxanium, sans-serif"
      >
        {card.text}
      </text>
    </g>
  )
}

export function FloorMapLabelsSheet({
  page,
  cards,
  preview = false,
}: {
  page: PageSize
  cards: Array<FloorLabelCard & { x: number; y: number }>
  preview?: boolean
}) {
  return (
    <WorksheetFrame
      page={page}
      title="Giant floor map — floor labels"
      preview={preview}
      ariaLabel="Floor map labels"
    >
      <text
        x={page.widthMm / 2}
        y={page.heightMm - 16}
        textAnchor="middle"
        fill={WORKSHEET_INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        Cut out the cards. Place latitude cards on the side edges and longitude
        cards on the top and bottom. Lay the Equator and Prime Meridian strips
        across the matching dashed lines.
      </text>
      {cards.map((card) => (
        <LabelCard key={`${card.kind}-${card.text}-${card.x}`} card={card} />
      ))}
    </WorksheetFrame>
  )
}

export function FloorMapKeySheet({
  page,
  grid,
  land,
  lakes,
  preview = false,
}: {
  page: PageSize
  grid: FloorGrid
  land: LandPolygon[]
  lakes: LandPolygon[]
  preview?: boolean
}) {
  const box = overviewBox(page)
  const projection = overviewProjection(box)
  const tiles = floorTiles(grid)
  return (
    <WorksheetFrame
      page={page}
      title="Giant floor map"
      answerKey
      preview={preview}
      ariaLabel="Floor map answer key"
    >
      <FloorMapDrawing
        box={box}
        projection={projection}
        land={land}
        lakes={lakes}
        colored
      />
      {tiles.map((tile) => {
        const nw = projection([tile.lonMin, tile.latMax])
        const se = projection([tile.lonMax, tile.latMin])
        if (!nw || !se) return null
        return (
          <g key={tile.id}>
            <rect
              x={nw[0]}
              y={nw[1]}
              width={se[0] - nw[0]}
              height={se[1] - nw[1]}
              fill="none"
              stroke={GRID}
              strokeWidth="0.25"
            />
            <text
              x={(nw[0] + se[0]) / 2}
              y={(nw[1] + se[1]) / 2}
              textAnchor="middle"
              fill={WORKSHEET_INK}
              fontSize={grid.cols > 8 ? "1.7" : "2.2"}
              fontFamily="Space Grotesk, sans-serif"
            >
              {tileRangeLabel(tile)}
            </text>
          </g>
        )
      })}
    </WorksheetFrame>
  )
}
