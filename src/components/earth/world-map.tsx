import { useMemo, useState } from "react"

import {
  CONTINENT_LABELS,
  OCEAN_LABELS,
  projectLatLon,
  unprojectLatLon,
  type ContinentId,
  type LatLon,
  type OceanId,
} from "@/lib/earth/geo-math"
import type { CountryFeature } from "@/lib/earth/countries"
import { cn } from "@/lib/utils"

const CONTINENT_FILL: Record<ContinentId, string> = {
  africa: "#e0b15a",
  antarctica: "#e8eef5",
  asia: "#d9784a",
  australia: "#c9a227",
  europe: "#6aa84f",
  "north-america": "#4f8fba",
  "south-america": "#7b6bb0",
}

export type WorldMapMode = "continents" | "oceans" | "grid"

export type WorldMapMarker = LatLon & {
  id: string
  label: string
}

type WorldMapProps = {
  countries: CountryFeature[]
  mode: WorldMapMode
  highlightContinent?: ContinentId | null
  highlightOcean?: OceanId | null
  foundContinents?: ContinentId[]
  foundOceans?: OceanId[]
  showGrid?: boolean
  markers?: WorldMapMarker[]
  onPick?: (point: LatLon) => void
}

function ringPath(ring: Array<[number, number]>): string {
  return ring
    .map((pair, index) => {
      const projected = projectLatLon(pair[1], pair[0])
      return `${index === 0 ? "M" : "L"}${projected.x.toFixed(2)} ${projected.y.toFixed(2)}`
    })
    .join(" ")
    .concat(" Z")
}

export function WorldMap({
  countries,
  mode,
  highlightContinent = null,
  highlightOcean = null,
  foundContinents = [],
  foundOceans = [],
  showGrid = false,
  markers = [],
  onPick,
}: WorldMapProps) {
  const [hover, setHover] = useState<string | null>(null)

  const paths = useMemo(
    () =>
      countries.flatMap((country, countryIndex) =>
        country.rings.map((ring, ringIndex) => ({
          key: `${countryIndex}-${ringIndex}`,
          continent: country.continent,
          d: ringPath(ring),
        }))
      ),
    [countries]
  )

  return (
    <div className="relative h-full w-full bg-[#0b3a5b]">
      <svg
        viewBox="0 0 360 180"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="World map"
        onClick={(event) => {
          if (!onPick) return
          const svg = event.currentTarget
          const rect = svg.getBoundingClientRect()
          const scale = Math.min(rect.width / 360, rect.height / 180)
          const offsetX = (rect.width - 360 * scale) / 2
          const offsetY = (rect.height - 180 * scale) / 2
          const x = (event.clientX - rect.left - offsetX) / scale
          const y = (event.clientY - rect.top - offsetY) / scale
          onPick(unprojectLatLon(x, y))
        }}
      >
        <rect width="360" height="180" fill="#0e4d73" />
        {mode === "oceans" ? (
          <>
            <OceanBand
              id="arctic"
              y={0}
              height={24}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanBand
              id="southern"
              y={150}
              height={30}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanLabel
              id="pacific"
              x={40}
              y={90}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanLabel
              id="atlantic"
              x={155}
              y={90}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanLabel
              id="indian"
              x={250}
              y={110}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanLabel
              id="arctic"
              x={180}
              y={14}
              active={highlightOcean}
              found={foundOceans}
            />
            <OceanLabel
              id="southern"
              x={180}
              y={156}
              active={highlightOcean}
              found={foundOceans}
            />
          </>
        ) : null}

        {paths.map((path) => {
          const continent = path.continent
          const found = continent ? foundContinents.includes(continent) : false
          const active = continent != null && continent === highlightContinent
          const fill =
            mode === "oceans"
              ? "#d9c7a1"
              : continent
                ? CONTINENT_FILL[continent]
                : "#cbb892"
          return (
            <path
              key={path.key}
              d={path.d}
              fill={fill}
              fillOpacity={
                mode === "continents" && highlightContinent && !active && !found
                  ? 0.45
                  : 1
              }
              stroke={active || found ? "#fff7d6" : "#1f3b2c"}
              strokeWidth={active || found ? 0.7 : 0.25}
              onMouseEnter={() =>
                setHover(continent ? CONTINENT_LABELS[continent] : null)
              }
              onMouseLeave={() => setHover(null)}
            />
          )
        })}

        {showGrid || mode === "grid" ? <GridLines /> : null}

        {markers.map((marker) => {
          const projected = projectLatLon(marker.lat, marker.lon)
          return (
            <g key={marker.id}>
              <circle
                cx={projected.x}
                cy={projected.y}
                r="2.2"
                fill="#f8fafc"
                stroke="#0f172a"
                strokeWidth="0.6"
              />
              <text
                x={projected.x + 3}
                y={projected.y - 2}
                fill="#f8fafc"
                fontSize="5"
              >
                {marker.label}
              </text>
            </g>
          )
        })}
      </svg>
      {hover ? (
        <p className="pointer-events-none absolute top-3 left-3 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          {hover}
        </p>
      ) : null}
    </div>
  )
}

function GridLines() {
  const latitudes = [-60, -30, 0, 30, 60]
  const longitudes = [-120, -60, 0, 60, 120, 180]
  return (
    <g className={cn("pointer-events-none")}>
      {latitudes.map((lat) => {
        const y = projectLatLon(lat, 0).y
        return (
          <g key={`lat-${lat}`}>
            <line
              x1="0"
              x2="360"
              y1={y}
              y2={y}
              stroke={lat === 0 ? "#fde68a" : "#e2e8f0"}
              strokeWidth={lat === 0 ? 1.1 : 0.4}
              strokeDasharray={lat === 0 ? undefined : "2 2"}
            />
          </g>
        )
      })}
      {longitudes.map((lon) => {
        const x = projectLatLon(0, lon).x
        return (
          <line
            key={`lon-${lon}`}
            x1={x}
            x2={x}
            y1="0"
            y2="180"
            stroke={lon === 0 ? "#fde68a" : "#e2e8f0"}
            strokeWidth={lon === 0 ? 1.1 : 0.4}
            strokeDasharray={lon === 0 ? undefined : "2 2"}
          />
        )
      })}
    </g>
  )
}

function OceanBand({
  id,
  y,
  height,
  active,
  found,
}: {
  id: OceanId
  y: number
  height: number
  active: OceanId | null
  found: OceanId[]
}) {
  const on = active === id || found.includes(id)
  return (
    <rect
      x="0"
      y={y}
      width="360"
      height={height}
      fill={on ? "#38bdf8" : "#0b4f78"}
      fillOpacity={on ? 0.45 : 0.2}
    />
  )
}

function OceanLabel({
  id,
  x,
  y,
  active,
  found,
}: {
  id: OceanId
  x: number
  y: number
  active: OceanId | null
  found: OceanId[]
}) {
  const on = active === id || found.includes(id)
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fill={on ? "#fef9c3" : "#dbeafe"}
      fontSize="6"
      className="pointer-events-none"
    >
      {OCEAN_LABELS[id]}
    </text>
  )
}
