import { WorksheetBrand } from "@/components/teachers/worksheet-brand"
import {
  battleshipProjection,
  formatAxisLatitude,
  formatAxisLongitude,
  gridLats,
  gridLons,
  layoutBattleship,
  projectCrossing,
  SHIP_LENGTHS,
  type AxisLabelMode,
  type BattleshipLayout,
  type GridStep,
  type MapBox,
} from "@/lib/earth/battleship/board"
import {
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
  EQUATOR_LINE,
  PRIME_MERIDIAN_LINE,
} from "@/lib/earth/earth-style"
import type { LandPolygon } from "@/lib/earth/land"
import { BY_NC_ATTRIBUTION } from "@/lib/export/license"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import { svgLandPaths, svgLinePath } from "@/lib/teachers/svg-map"
import { WORKSHEET_BRAND_WIDTH_MM } from "@/lib/teachers/worksheet-brand"

const INK = "#1f2933"
const GRID = "#64748b"

function meridianPoints(lon: number): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lat = -75; lat <= 75; lat += 3) points.push([lon, lat])
  return points
}

function parallelPoints(lat: number): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lon = -180; lon <= 180; lon += 3) points.push([lon, lat])
  return points
}

function BattleMap({
  box,
  land,
  lakes,
  step,
  labels,
  title,
}: {
  box: MapBox
  land: LandPolygon[]
  lakes: LandPolygon[]
  step: GridStep
  labels: AxisLabelMode
  title: string
}) {
  const projection = battleshipProjection(box)
  const landPaths = svgLandPaths(projection, land)
  const lakePaths = svgLandPaths(projection, lakes, false)
  const lats = gridLats(step)
  const lons = gridLons(step)

  return (
    <g>
      <text
        x={PAGE_MARGIN_MM}
        y={box.y - 1.6}
        fill={INK}
        fontSize="3.2"
        fontFamily="Oxanium, sans-serif"
      >
        {title}
      </text>
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={box.height}
        fill={EARTH_OCEAN}
        stroke={INK}
        strokeWidth="0.3"
      />
      {landPaths.map((path, index) => (
        <path
          key={`land-${index}`}
          d={path.d}
          fill={path.ice ? EARTH_ICE : EARTH_LAND}
          stroke={path.ice ? EARTH_ICE_COAST : EARTH_COAST}
          strokeWidth="0.18"
        />
      ))}
      {lakePaths.map((path, index) => (
        <path
          key={`lake-${index}`}
          d={path.d}
          fill={EARTH_OCEAN}
          stroke={EARTH_COAST}
          strokeWidth="0.12"
        />
      ))}
      {lats.map((lat) => (
        <path
          key={`lat-${lat}`}
          d={svgLinePath(projection, parallelPoints(lat))}
          fill="none"
          stroke={lat === 0 ? EQUATOR_LINE : GRID}
          strokeWidth={lat === 0 ? 0.55 : 0.18}
        />
      ))}
      {lons.map((lon) => (
        <path
          key={`lon-${lon}`}
          d={svgLinePath(projection, meridianPoints(lon))}
          fill="none"
          stroke={lon === 0 ? PRIME_MERIDIAN_LINE : GRID}
          strokeWidth={lon === 0 ? 0.55 : 0.18}
        />
      ))}
      {lats.flatMap((lat) =>
        lons.map((lon) => {
          const point = projectCrossing(box, lat, lon)
          return (
            <circle
              key={`${lat}:${lon}`}
              cx={point.x}
              cy={point.y}
              r="0.45"
              fill={INK}
            />
          )
        })
      )}
      {labels === "filled"
        ? lats.map((lat) => {
            const point = projectCrossing(box, lat, -180)
            return (
              <text
                key={`lat-label-${lat}`}
                x={box.x - 1.4}
                y={point.y + 0.9}
                textAnchor="end"
                fill={INK}
                fontSize="2.3"
                fontFamily="Space Grotesk, sans-serif"
              >
                {formatAxisLatitude(lat)}
              </text>
            )
          })
        : null}
      {labels === "filled"
        ? lons.map((lon) => {
            const point = projectCrossing(box, -75, lon)
            return (
              <text
                key={`lon-label-${lon}`}
                x={point.x}
                y={box.y + box.height + 3.4}
                textAnchor="middle"
                fill={INK}
                fontSize="2.2"
                fontFamily="Space Grotesk, sans-serif"
              >
                {formatAxisLongitude(lon)}
              </text>
            )
          })
        : null}
    </g>
  )
}

function SheetChrome({ page, title }: { page: PageSize; title: string }) {
  return (
    <>
      <rect width={page.widthMm} height={page.heightMm} fill="#ffffff" />
      <text
        x={PAGE_MARGIN_MM}
        y={PAGE_MARGIN_MM + 5}
        fill={INK}
        fontSize="5"
        fontFamily="Oxanium, sans-serif"
      >
        {title}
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
    </>
  )
}

export function BattleshipPlayerSheet({
  page,
  land,
  lakes,
  step,
  labels,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  step: GridStep
  labels: AxisLabelMode
  preview?: boolean
}) {
  const layout = layoutBattleship(page, step)
  return (
    <svg
      className="worksheet-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label="Coordinate battleship player sheet"
    >
      <SheetChrome page={page} title="Coordinate battleship" />
      <BattleMap
        box={layout.theirOcean}
        land={land}
        lakes={lakes}
        step={step}
        labels={labels}
        title="Their ocean: mark your shots"
      />
      <line
        x1={PAGE_MARGIN_MM}
        y1={layout.foldY}
        x2={page.widthMm - PAGE_MARGIN_MM}
        y2={layout.foldY}
        stroke={INK}
        strokeWidth="0.3"
        strokeDasharray="1.6 1.1"
      />
      <text
        x={PAGE_MARGIN_MM}
        y={layout.foldY - 1.4}
        fill={INK}
        fontSize="2.4"
        fontFamily="Space Grotesk, sans-serif"
      >
        Fold here so this half stands as a screen
      </text>
      <BattleMap
        box={layout.myFleet}
        land={land}
        lakes={lakes}
        step={step}
        labels={labels}
        title="My fleet: place ships on the crossings"
      />
      <text
        x={PAGE_MARGIN_MM}
        y={page.heightMm - PAGE_MARGIN_MM - 3.5}
        fill={INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        {BY_NC_ATTRIBUTION}
      </text>
    </svg>
  )
}

function FleetPieces({
  layout,
  x,
  y,
  title,
}: {
  layout: BattleshipLayout
  x: number
  y: number
  title: string
}) {
  return (
    <g>
      <text
        x={x}
        y={y}
        fill={INK}
        fontSize="3.2"
        fontFamily="Oxanium, sans-serif"
      >
        {title}
      </text>
      {SHIP_LENGTHS.map((length, index) => {
        const top = y + 4 + index * (layout.shipHeightMm + 3)
        return (
          <g key={`${title}-${length}-${index}`}>
            <rect
              x={x}
              y={top}
              width={layout.shipWidthsMm[index]}
              height={layout.shipHeightMm}
              rx="1.2"
              fill="#dbeafe"
              stroke={INK}
              strokeWidth="0.3"
            />
            <text
              x={x + 1.6}
              y={top + layout.shipHeightMm * 0.72}
              fill={INK}
              fontSize="2.4"
              fontFamily="Space Grotesk, sans-serif"
            >
              {length} crossings
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function BattleshipPiecesSheet({
  page,
  step,
  preview = false,
}: {
  page: PageSize
  step: GridStep
  preview?: boolean
}) {
  const layout = layoutBattleship(page, step)
  const left = PAGE_MARGIN_MM
  const right = page.widthMm / 2 + 4
  const fleetTop = PAGE_MARGIN_MM + 20
  const tokenTop =
    fleetTop + SHIP_LENGTHS.length * (layout.shipHeightMm + 3) + 10
  const tokens = Array.from({ length: 24 }, (_, index) => index)

  return (
    <svg
      className="worksheet-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label="Coordinate battleship pieces"
    >
      <SheetChrome page={page} title="Coordinate battleship pieces" />
      <FleetPieces
        layout={layout}
        x={left}
        y={fleetTop}
        title="Player 1 ships — cut out"
      />
      <FleetPieces
        layout={layout}
        x={right}
        y={fleetTop}
        title="Player 2 ships — cut out"
      />
      <text
        x={left}
        y={tokenTop}
        fill={INK}
        fontSize="3.2"
        fontFamily="Oxanium, sans-serif"
      >
        Hit and miss tokens — cut out
      </text>
      {tokens.map((index) => {
        const column = index % 12
        const row = Math.floor(index / 12)
        const cx = left + 4 + column * (layout.tokenMm + 2.2)
        const cy = tokenTop + 6 + row * (layout.tokenMm + 2.2)
        const hit = index < 12
        return (
          <g key={index}>
            <circle
              cx={cx}
              cy={cy}
              r={layout.tokenMm / 2}
              fill={hit ? "#fecaca" : "#e2e8f0"}
              stroke={INK}
              strokeWidth="0.25"
            />
            <text
              x={cx}
              y={cy + 0.8}
              textAnchor="middle"
              fill={INK}
              fontSize="2"
              fontFamily="Space Grotesk, sans-serif"
            >
              {hit ? "H" : "M"}
            </text>
          </g>
        )
      })}
      <text
        x={left}
        y={tokenTop + 22}
        fill={INK}
        fontSize="3.2"
        fontFamily="Oxanium, sans-serif"
      >
        How to play
      </text>
      {[
        "Print the player sheet twice, once for each partner. Cardstock helps the fold stand up.",
        "Cut out the ships and tokens. Fold each player sheet on the dashed line.",
        "Place your four ships on crossings of My fleet. Ships may run east–west or north–south.",
        "Take turns calling a latitude and longitude, such as 30° S, 60° E.",
        "Mark shots in pencil on Their ocean. Put a token on My fleet when a shot hits or misses.",
        "The 180° edge is not a crossing. The first player to find every enemy ship wins.",
      ].map((line, index) => (
        <text
          key={line}
          x={left}
          y={tokenTop + 28 + index * 4.2}
          fill={INK}
          fontSize="2.7"
          fontFamily="Space Grotesk, sans-serif"
        >
          {line}
        </text>
      ))}
      <text
        x={PAGE_MARGIN_MM}
        y={page.heightMm - PAGE_MARGIN_MM - 3.5}
        fill={INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        {BY_NC_ATTRIBUTION}
      </text>
    </svg>
  )
}
