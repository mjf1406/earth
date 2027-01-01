import {
  Arrow,
  Label,
  lerp,
  ramp,
  type PlateScene,
  type SceneProps,
} from "./shared"

const PEAKS: Array<[number, number, number]> = [
  [322, 82, 0.8],
  [308, 118, 1.1],
  [330, 150, 0.9],
  [312, 188, 1.3],
  [328, 226, 1],
  [310, 260, 1.15],
  [324, 296, 0.85],
]

/** Coastlines that fit together along the seam. */
const SEAM = "L320 74 L308 112 L330 146 L310 184 L328 222 L310 258 L322 308"
const WEST = `M70 96 Q150 44 320 52 ${SEAM} Q200 340 104 292 Q38 248 56 184 Q34 132 70 96 Z`
const EAST = `M572 82 Q470 40 320 52 ${SEAM} Q440 344 540 300 Q612 262 588 196 Q616 128 572 82 Z`

function MeetScene({ t }: SceneProps) {
  const approach = ramp(t, 0.06, 0.55)
  const offset = lerp(62, 0, approach)

  return (
    <g>
      <rect width="640" height="360" fill="#12557a" />
      {[
        { d: WEST, x: -offset, fill: "#c2a15a" },
        { d: EAST, x: offset, fill: "#6d9f58" },
      ].map((land) => (
        <path
          key={land.fill}
          d={land.d}
          transform={`translate(${land.x} 0)`}
          fill={land.fill}
          stroke="#fef3c7"
          strokeWidth="2"
        />
      ))}

      {PEAKS.map(([x, y, size], index) => {
        const rise = ramp(t, 0.52 + index * 0.035, 0.68 + index * 0.035)
        const w = 25 * size
        const h = 42 * size * rise
        const base = y + 14
        return rise > 0 ? (
          <g key={y}>
            <path
              d={`M${x - w} ${base} L${x} ${base - h} L${x + w} ${base} Z`}
              fill="#78716c"
              stroke="#292524"
              strokeWidth="1.5"
            />
            <path
              d={`M${x - w * 0.38} ${base - h * 0.62} L${x} ${base - h} L${x + w * 0.38} ${base - h * 0.62} Z`}
              fill="#f8fafc"
            />
          </g>
        ) : null
      })}

      <Arrow x1={130 - offset} y1={186} x2={226 - offset} y2={186} />
      <Arrow x1={510 + offset} y1={186} x2={414 + offset} y2={186} />
      <Label x={166 - offset} y={228}>
        Continent
      </Label>
      <Label x={474 + offset} y={228}>
        Continent
      </Label>
      <Label x={320} y={32} size={18} opacity={ramp(t, 0.78, 0.9)}>
        Mountains
      </Label>
    </g>
  )
}

export const meetScene: PlateScene = {
  title: "Two continents, seen from above",
  seconds: 8,
  captions: [
    { from: 0, text: "Watch the two pieces of land." },
    { from: 0.3, text: "The water between them is disappearing." },
    { from: 0.55, text: "Mountains rise along the line where they meet." },
  ],
  Scene: MeetScene,
}
