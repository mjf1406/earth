import { useId } from "react"

import { WorksheetBrand } from "@/components/teachers/worksheet-brand"
import {
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
} from "@/lib/earth/earth-style"
import type { LandPolygon } from "@/lib/earth/land"
import {
  formatPieceArea,
  matBox,
  matScale,
  mercatorMatProjection,
  packPieces,
  type PackedPiece,
  type TrueSizePiece,
} from "@/lib/earth/true-size/pieces"
import { BY_NC_ATTRIBUTION } from "@/lib/export/license"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import { svgLandPaths } from "@/lib/teachers/svg-map"
import { WORKSHEET_BRAND_WIDTH_MM } from "@/lib/teachers/worksheet-brand"
import type { UnitSystem } from "@/lib/units"

const INK = "#1f2933"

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

export function TrueSizeMatSheet({
  page,
  land,
  lakes,
  preview = false,
}: {
  page: PageSize
  land: LandPolygon[]
  lakes: LandPolygon[]
  preview?: boolean
}) {
  const box = matBox(page)
  const projection = mercatorMatProjection(box)
  const landPaths = svgLandPaths(projection, land)
  const lakePaths = svgLandPaths(projection, lakes, false)
  const clipId = useId().replace(/:/g, "")
  const guessY = box.y + box.height + 4

  return (
    <svg
      className="worksheet-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label="True-size cutouts map"
    >
      <SheetChrome page={page} title="True-size cutouts" />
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
        fill={EARTH_OCEAN}
        stroke={INK}
        strokeWidth="0.3"
      />
      <g clipPath={`url(#${clipId})`}>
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
      </g>
      <rect
        x={PAGE_MARGIN_MM}
        y={guessY}
        width={page.widthMm - PAGE_MARGIN_MM * 2}
        height={22}
        fill="#f8fafc"
        stroke={INK}
        strokeWidth="0.25"
      />
      <text
        x={PAGE_MARGIN_MM + 3}
        y={guessY + 6}
        fill={INK}
        fontSize="3"
        fontFamily="Oxanium, sans-serif"
      >
        Guess, then check
      </text>
      <text
        x={PAGE_MARGIN_MM + 3}
        y={guessY + 12}
        fill={INK}
        fontSize="2.7"
        fontFamily="Space Grotesk, sans-serif"
      >
        How many Greenlands fit in Africa? Guess ______ Then trace the Greenland
        cutout over Africa and count ______
      </text>
      <text
        x={PAGE_MARGIN_MM + 3}
        y={guessY + 18}
        fill={INK}
        fontSize="2.5"
        fontFamily="Space Grotesk, sans-serif"
      >
        Cut out the pieces on the next page. Lay each true-size shape on this
        Mercator map. {BY_NC_ATTRIBUTION}
      </text>
    </svg>
  )
}

function PieceDrawing({
  piece,
  showNames,
  showAreas,
  units,
}: {
  piece: PackedPiece
  showNames: boolean
  showAreas: boolean
  units: UnitSystem
}) {
  return (
    <g transform={`translate(${piece.x} ${piece.y})`}>
      <path d={piece.path} fill={EARTH_LAND} stroke="none" />
      <path d={piece.outline} fill="none" stroke={INK} strokeWidth="0.35" />
      {showNames ? (
        <text
          x={piece.width / 2}
          y={-1.2}
          textAnchor="middle"
          fill={INK}
          fontSize="2.6"
          fontFamily="Oxanium, sans-serif"
        >
          {piece.label}
        </text>
      ) : null}
      {showAreas ? (
        <text
          x={piece.width / 2}
          y={piece.height + 4.2}
          textAnchor="middle"
          fill={INK}
          fontSize="2.2"
          fontFamily="Space Grotesk, sans-serif"
        >
          {formatPieceArea(piece.areaKm2, units)}
        </text>
      ) : null}
    </g>
  )
}

export function TrueSizePiecesSheet({
  page,
  pieces,
  showNames,
  showAreas,
  units,
  preview = false,
}: {
  page: PageSize
  pieces: TrueSizePiece[]
  showNames: boolean
  showAreas: boolean
  units: UnitSystem
  preview?: boolean
}) {
  const packed = packPieces(pieces, page, matScale(page))
  return (
    <svg
      className="worksheet-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label="True-size cutouts pieces"
    >
      <SheetChrome
        page={page}
        title="True-size cutouts — cut along the outlines"
      />
      {packed
        ? packed.map((piece) => (
            <PieceDrawing
              key={piece.id}
              piece={piece}
              showNames={showNames}
              showAreas={showAreas}
              units={units}
            />
          ))
        : null}
      <text
        x={PAGE_MARGIN_MM}
        y={page.heightMm - PAGE_MARGIN_MM - 3.5}
        fill={INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        Each piece is drawn at the same scale as the equator on the map.{" "}
        {BY_NC_ATTRIBUTION}
      </text>
    </svg>
  )
}
