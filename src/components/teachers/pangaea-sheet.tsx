import {
  WORKSHEET_INK,
  WorksheetFrame,
} from "@/components/teachers/worksheet-frame"
import { EARTH_LAND } from "@/lib/earth/earth-style"
import {
  drawPangaeaKey,
  type AnswerKeyMode,
} from "@/lib/earth/pangaea/key-layout"
import { FOSSIL_LABELS, type FossilId } from "@/lib/earth/pangaea/fossils"
import type {
  PackedPangaeaPiece,
  PangaeaPiece,
} from "@/lib/earth/pangaea/pieces"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"

const PIECE_FILL: Record<string, string> = {
  "north-america": "#f4c2d7",
  greenland: "#c5e4f5",
  "south-america": "#9ec9ea",
  africa: "#f0c2a0",
  eurasia: "#f3d48a",
  india: "#9ed9c4",
  antarctica: "#d7eef8",
  australia: "#f3ee9a",
}

function FossilMark({ id, x, y }: { id: FossilId; x: number; y: number }) {
  if (id === "glossopteris") {
    return (
      <path
        d={`M${x},${y - 2.2} Q${x + 2.2},${y} ${x},${y + 2.2} Q${x - 2.2},${y} ${x},${y - 2.2}`}
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.35"
      />
    )
  }
  if (id === "mesosaurus") {
    return (
      <rect
        x={x - 1.8}
        y={y - 1.8}
        width="3.6"
        height="3.6"
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.35"
      />
    )
  }
  if (id === "lystrosaurus") {
    return (
      <polygon
        points={`${x},${y - 2.2} ${x + 2.1},${y + 1.6} ${x - 2.1},${y + 1.6}`}
        fill="#ffffff"
        stroke={WORKSHEET_INK}
        strokeWidth="0.35"
      />
    )
  }
  return (
    <circle
      cx={x}
      cy={y}
      r="1.9"
      fill="#ffffff"
      stroke={WORKSHEET_INK}
      strokeWidth="0.35"
    />
  )
}

function FossilLegend({ x, y }: { x: number; y: number }) {
  const items: FossilId[] = [
    "glossopteris",
    "mesosaurus",
    "lystrosaurus",
    "cynognathus",
  ]
  return (
    <g>
      {items.map((id, index) => {
        const itemX = x + index * 48
        return (
          <g key={id}>
            <FossilMark id={id} x={itemX} y={y} />
            <text
              x={itemX + 4}
              y={y + 1.1}
              fill={WORKSHEET_INK}
              fontSize="2.5"
              fontFamily="Space Grotesk, sans-serif"
            >
              {FOSSIL_LABELS[id]}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function PangaeaPiecesSheet({
  page,
  pieces,
  showNames,
  showFossils,
  fossilMarks,
  preview = false,
}: {
  page: PageSize
  pieces: PackedPangaeaPiece[]
  showNames: boolean
  showFossils: boolean
  fossilMarks: Array<{ pieceId: string; id: FossilId; x: number; y: number }>
  preview?: boolean
}) {
  return (
    <WorksheetFrame
      page={page}
      title="Pangaea jigsaw — cut along the outlines"
      preview={preview}
      ariaLabel="Pangaea jigsaw pieces"
    >
      {pieces.map((piece) => (
        <g key={piece.id} transform={`translate(${piece.x} ${piece.y})`}>
          <path d={piece.path} fill={PIECE_FILL[piece.id] ?? EARTH_LAND} />
          <path
            d={piece.outline}
            fill="none"
            stroke={WORKSHEET_INK}
            strokeWidth="0.35"
          />
          {showNames ? (
            <text
              x={piece.width / 2}
              y={-1.4}
              textAnchor="middle"
              fill={WORKSHEET_INK}
              fontSize="2.8"
              fontFamily="Oxanium, sans-serif"
            >
              {piece.label}
            </text>
          ) : null}
          {showFossils
            ? fossilMarks
                .filter((mark) => mark.pieceId === piece.id)
                .map((mark, index) => (
                  <FossilMark
                    key={`${mark.id}-${index}`}
                    id={mark.id}
                    x={mark.x}
                    y={mark.y}
                  />
                ))
            : null}
        </g>
      ))}
      {showFossils ? (
        <FossilLegend
          x={PAGE_MARGIN_MM}
          y={page.heightMm - PAGE_MARGIN_MM - 6}
        />
      ) : null}
    </WorksheetFrame>
  )
}

export function PangaeaEvidenceSheet({
  page,
  preview = false,
}: {
  page: PageSize
  preview?: boolean
}) {
  const lines = [
    "Which edges fit together? Name the pairs.",
    "Which fossil clues match across those edges?",
    "Why do you think these lands were once joined?",
    "What is still uncertain in your arrangement?",
  ]
  return (
    <WorksheetFrame
      page={page}
      title="Pangaea jigsaw — evidence"
      preview={preview}
      ariaLabel="Pangaea jigsaw evidence sheet"
    >
      {lines.map((line, index) => {
        const y = PAGE_MARGIN_MM + 28 + index * 38
        return (
          <g key={line}>
            <text
              x={PAGE_MARGIN_MM}
              y={y}
              fill={WORKSHEET_INK}
              fontSize="3.4"
              fontFamily="Oxanium, sans-serif"
            >
              {line}
            </text>
            <line
              x1={PAGE_MARGIN_MM}
              y1={y + 10}
              x2={page.widthMm - PAGE_MARGIN_MM}
              y2={y + 10}
              stroke={WORKSHEET_INK}
              strokeWidth="0.2"
            />
            <line
              x1={PAGE_MARGIN_MM}
              y1={y + 20}
              x2={page.widthMm - PAGE_MARGIN_MM}
              y2={y + 20}
              stroke={WORKSHEET_INK}
              strokeWidth="0.2"
            />
            <line
              x1={PAGE_MARGIN_MM}
              y1={y + 30}
              x2={page.widthMm - PAGE_MARGIN_MM}
              y2={y + 30}
              stroke={WORKSHEET_INK}
              strokeWidth="0.2"
            />
          </g>
        )
      })}
    </WorksheetFrame>
  )
}

export function PangaeaKeySheet({
  page,
  pieces,
  mode,
  showFossils,
  preview = false,
}: {
  page: PageSize
  pieces: PangaeaPiece[]
  mode: Exclude<AnswerKeyMode, "none">
  showFossils: boolean
  preview?: boolean
}) {
  const drawing = drawPangaeaKey(pieces, page, mode, showFossils)
  const note =
    mode === "illustrative"
      ? "Illustrative, not a scientific reconstruction."
      : "Published model: Matthews et al. 2016, 250 million years ago. Each piece moves as one block, so Asia travels with Europe even though parts of Asia had not yet joined."
  return (
    <WorksheetFrame
      page={page}
      title="Pangaea jigsaw"
      answerKey
      preview={preview}
      ariaLabel="Pangaea jigsaw answer key"
    >
      {drawing.pieces.map((piece) => (
        <g key={piece.id}>
          <path
            d={piece.path}
            fill={PIECE_FILL[piece.id] ?? EARTH_LAND}
            stroke="none"
          />
          <path
            d={piece.outline}
            fill="none"
            stroke={WORKSHEET_INK}
            strokeWidth="0.3"
          />
        </g>
      ))}
      {drawing.fossils.map((fossil, index) => (
        <FossilMark
          key={`${fossil.clue.id}-${index}`}
          id={fossil.clue.id}
          x={fossil.x}
          y={fossil.y}
        />
      ))}
      {showFossils ? (
        <FossilLegend
          x={PAGE_MARGIN_MM}
          y={page.heightMm - PAGE_MARGIN_MM - 14}
        />
      ) : null}
      <text
        x={PAGE_MARGIN_MM}
        y={page.heightMm - PAGE_MARGIN_MM - 7}
        fill={WORKSHEET_INK}
        fontSize="2.4"
        fontFamily="Space Grotesk, sans-serif"
      >
        {note}
      </text>
    </WorksheetFrame>
  )
}
