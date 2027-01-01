import {
  Arrow,
  fract,
  Label,
  profile,
  type PlateScene,
  type SceneProps,
} from "./shared"

const FAULT = 320
/** Times when the stuck fault suddenly lets go. */
const SLIPS = [0.46, 0.86]
const TRAVEL = 58

const TREES: Array<[number, number]> = [
  [96, 128],
  [168, 272],
  [262, 120],
  [236, 252],
  [388, 96],
  [452, 262],
  [538, 130],
  [382, 286],
]

function SlideScene({ t }: SceneProps) {
  const moved = t * TRAVEL
  const slipped = SLIPS.reduce(
    (total, at) => (t >= at ? at * TRAVEL : total),
    0
  )
  const quake = SLIPS.find((at) => t >= at && t < at + 0.1)
  const quakeAge = quake === undefined ? 1 : (t - quake) / 0.1
  const shake = Math.sin(quakeAge * 40) * 7 * (1 - quakeAge)

  // Far from the fault the ground keeps moving. At the fault it sticks.
  const drift = (x: number) => {
    const far = 1 - Math.exp(-Math.abs(x - FAULT) / 62)
    const amount = slipped + (moved - slipped) * far
    return x < FAULT ? -amount : amount
  }
  const line = (y: number, from: number, to: number) =>
    `M${profile(from, to, (x) => y + drift(x))}`
  const road = (y: number) => [
    line(y, 20, FAULT - 0.1),
    line(y, FAULT + 0.1, 620),
  ]

  return (
    <g transform={`translate(${shake} ${shake * 0.4})`}>
      <rect x="20" y="50" width="300" height="276" fill="#4d7c4f" />
      <rect x="320" y="50" width="300" height="276" fill="#8a8250" />

      <defs>
        <clipPath id="plate-slide-map">
          <rect x="20" y="50" width="600" height="276" />
        </clipPath>
      </defs>
      <g clipPath="url(#plate-slide-map)">
        {road(212).map((d) => (
          <g key={d} fill="none">
            <path d={d} stroke="#1f2937" strokeWidth="22" />
            <path
              d={d}
              stroke="#fde047"
              strokeWidth="2.5"
              strokeDasharray="12 10"
            />
          </g>
        ))}
        {road(128).map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="8"
            strokeLinecap="round"
          />
        ))}
        {TREES.map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y + drift(x)})`}>
            <circle r="11" fill="#14532d" />
            <circle cx="-3" cy="-3" r="5" fill="#22803f" />
          </g>
        ))}
      </g>

      <path
        d="M320 44 L316 90 L323 138 L317 188 L324 236 L318 284 L320 332"
        fill="none"
        stroke="#1c1917"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {quake !== undefined
        ? [0, 0.33, 0.66].map((offset) => {
            const pulse = fract(quakeAge + offset)
            return (
              <circle
                key={offset}
                cx={FAULT}
                cy="188"
                r={10 + pulse * 80}
                fill="none"
                stroke="#fb7185"
                strokeWidth="4"
                opacity={1 - pulse}
              />
            )
          })
        : null}

      <Arrow x1={62} y1={290} x2={62} y2={230} />
      <Arrow x1={578} y1={86} x2={578} y2={146} />
      <Label x={130} y={348} size={14}>
        Pacific Plate
      </Label>
      <Label x={510} y={348} size={14}>
        North American Plate
      </Label>
      <Label x={FAULT} y={34}>
        San Andreas Fault
      </Label>
      {quake !== undefined ? (
        <Label x={FAULT} y={160} size={24} color="#fda4af">
          Slip!
        </Label>
      ) : null}
    </g>
  )
}

export const slideScene: PlateScene = {
  title: "The San Andreas Fault, seen from above",
  seconds: 11,
  captions: [
    { from: 0, text: "A road and a creek cross the fault." },
    { from: 0.14, text: "The edges are stuck, so the ground slowly bends." },
    { from: 0.46, text: "Snap! The ground slips. That is an earthquake." },
    { from: 0.58, text: "It sticks again and starts to bend." },
    { from: 0.86, text: "Another slip. The road breaks even farther apart." },
  ],
  Scene: SlideScene,
}
