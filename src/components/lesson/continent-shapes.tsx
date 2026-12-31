import { LineSwatch } from "@/components/earth/line-swatch"
import { CONTINENT_LABELS, type ContinentId } from "@/lib/earth/geo-math"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  continentShape,
  sharedScaleContinentShapes,
  type ContinentShapeLine,
} from "@/lib/earth/continent-shapes"
import { NAMED_LINE_STYLES } from "@/lib/earth/named-lines"

const SHAPE_FILL = "#F8FAFC"
const SHAPE_STROKE = "#94A3B8"

function ShapeFigure({
  id,
  path,
  viewBox,
  label,
  lines = [],
  compact = false,
}: {
  id: ContinentId
  path: string
  viewBox: string
  label: boolean
  lines?: ContinentShapeLine[]
  compact?: boolean
}) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-1">
      <svg
        viewBox={viewBox}
        className={
          compact ? "mx-auto h-20 w-full sm:h-28 md:h-auto" : "h-auto w-full"
        }
        role="img"
        aria-label={label ? CONTINENT_LABELS[id] : "Continent shape"}
      >
        <path
          d={path}
          fill={SHAPE_FILL}
          stroke={SHAPE_STROKE}
          strokeWidth={1.2}
        />
        {lines.map((line) => (
          <path
            key={line.id}
            d={line.path}
            fill="none"
            stroke={NAMED_LINE_STYLES[line.id].color}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        ))}
      </svg>
      {label ? (
        <figcaption className="text-center text-xs text-white sm:text-sm">
          {CONTINENT_LABELS[id]}
        </figcaption>
      ) : null}
    </figure>
  )
}

function ReferenceLineKey({ lines }: { lines: ContinentShapeLine[] }) {
  if (lines.length === 0) return null
  return (
    <ul className="flex flex-wrap items-center justify-center gap-3 text-xs text-white sm:text-sm">
      {lines.map((line) => {
        const style = NAMED_LINE_STYLES[line.id]
        return (
          <li key={line.id} className="flex items-center gap-2">
            <LineSwatch style={style} />
            {style.label}
          </li>
        )
      })}
    </ul>
  )
}

export function ContinentShapes({
  countries,
  continents,
  showLabels = false,
  showReferenceLines = false,
}: {
  countries: CountryFeature[]
  continents: ContinentId[]
  showLabels?: boolean
  showReferenceLines?: boolean
}) {
  if (continents.length === 1) {
    const only = continents[0]!
    const shape = continentShape(countries, only)
    if (!shape) return <div className="h-full w-full bg-[#07141f]" />
    const lines = showReferenceLines ? shape.lines : []
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#07141f] p-4">
        <div className="flex w-full max-w-md flex-col items-center gap-3">
          <ShapeFigure
            id={only}
            path={shape.path}
            viewBox="0 0 240 240"
            label={showLabels}
            lines={lines}
          />
          <ReferenceLineKey lines={lines} />
        </div>
      </div>
    )
  }

  const layout = sharedScaleContinentShapes(countries, continents)
  return (
    <div className="flex h-full w-full items-start justify-center overflow-y-auto bg-[#07141f] p-2 sm:items-center sm:p-4">
      <div className="grid w-full max-w-4xl grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {layout.shapes.map((shape) => (
          <ShapeFigure
            key={shape.id}
            id={shape.id}
            path={shape.path}
            viewBox="0 0 160 160"
            label={showLabels}
            compact
          />
        ))}
      </div>
    </div>
  )
}
