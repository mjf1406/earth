import { Label, lerp, ramp, type PlateScene, type SceneProps } from "./shared"

const CX = 320
const CY = 182
const R = 120

/** Jagged crack from the north pole to the south pole, as x offsets. */
const CRACK: Array<[number, number]> = [
  [0, -120],
  [-9, -92],
  [7, -70],
  [-6, -44],
  [11, -18],
  [-8, 6],
  [6, 34],
  [-11, 62],
  [5, 90],
  [0, 120],
]

const CRACK_LINE = CRACK.map(([x, y]) => `${CX + x},${CY + y}`).join(" L")

function halfShape(side: -1 | 1) {
  const sweep = side === -1 ? 0 : 1
  const back = [...CRACK]
    .reverse()
    .map(([x, y]) => `${CX + x},${CY + y}`)
    .join(" L")
  return `M${CX},${CY - R} A${R},${R} 0 0 ${sweep} ${CX},${CY + R} L${back} Z`
}

function Surface() {
  return (
    <g>
      <circle cx={CX} cy={CY} r={R} fill="#1d6fa5" />
      <path
        d="M236 112 Q268 78 304 96 Q318 120 290 134 Q292 156 268 160 Q238 152 236 112 Z"
        fill="#4d9a52"
      />
      <path
        d="M270 180 Q302 174 312 198 Q306 232 284 262 Q266 236 270 180 Z"
        fill="#4d9a52"
      />
      <path
        d="M338 100 Q388 86 424 128 Q416 148 388 140 Q402 176 380 214 Q356 196 354 160 Q326 140 338 100 Z"
        fill="#5aa85e"
      />
      <path d="M404 226 Q430 214 428 240 Q410 256 398 244 Z" fill="#c9a45c" />
      <circle cx={CX} cy={CY} r={R} fill="url(#plate-globe-shade)" />
    </g>
  )
}

/** The flat cut face, which turns toward the viewer as the halves open. */
function CutFace({ x, turn }: { x: number; turn: number }) {
  const layers = [
    { scale: 1, fill: "#8d6a4f" },
    { scale: 0.91, fill: "#d9531e" },
    { scale: 0.72, fill: "#ea7424" },
    { scale: 0.53, fill: "#f59e0b" },
    { scale: 0.28, fill: "#fb923c" },
    { scale: 0.14, fill: "#fde68a" },
  ]
  return (
    <g>
      {layers.map((layer) => (
        <ellipse
          key={layer.scale}
          cx={x}
          cy={CY}
          rx={R * turn * layer.scale}
          ry={R * layer.scale}
          fill={layer.fill}
        />
      ))}
    </g>
  )
}

function LayersScene({ t }: SceneProps) {
  const crack = ramp(t, 0.12, 0.36)
  const open = ramp(t, 0.4, 0.75)
  const labels = ramp(t, 0.74, 0.88)
  const shaking = t > 0.14 && t < 0.42
  const shake = shaking ? Math.sin(t * 520) * 3 : 0
  const gap = lerp(0, 88, open)
  const turn = lerp(0, 0.5, open)
  const right = CX + gap

  return (
    <g>
      <defs>
        <radialGradient id="plate-globe-shade" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </radialGradient>
        <clipPath id="plate-half-left">
          <path d={halfShape(-1)} />
        </clipPath>
        <clipPath id="plate-half-right">
          <path d={halfShape(1)} />
        </clipPath>
      </defs>

      {([-1, 1] as const).map((side) => (
        <g key={side} transform={`translate(${side * gap + shake} 0)`}>
          <g clipPath={`url(#plate-half-${side === -1 ? "left" : "right"})`}>
            <Surface />
          </g>
          <CutFace x={CX} turn={turn} />
        </g>
      ))}

      {open === 0 && crack > 0 ? (
        <g transform={`translate(${shake} 0)`} fill="none">
          {[
            { color: "#7c2d12", width: 8 },
            { color: "#fbbf24", width: 3 },
          ].map((line) => (
            <path
              key={line.color}
              d={`M${CRACK_LINE}`}
              stroke={line.color}
              strokeWidth={line.width}
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - crack}
            />
          ))}
        </g>
      ) : null}

      <g opacity={labels}>
        <g stroke="#f8fafc" strokeWidth="1.5" fill="none">
          <path d={`M${right + 44} ${CY - 81} L526 78`} />
          <path d={`M${right + 40} ${CY} H526`} />
          <path d={`M${right + 10} ${CY + 8} L526 262`} />
          <path d={`M${right + 4} ${CY + 18} L526 306`} />
        </g>
        <Label x={532} y={74} anchor="start" size={18} color="#fde047">
          Crust
        </Label>
        <Label x={532} y={94} anchor="start" size={12}>
          thin and rocky
        </Label>
        <Label x={532} y={180} anchor="start" size={18} color="#fdba74">
          Mantle
        </Label>
        <Label x={532} y={200} anchor="start" size={12}>
          thick, hot rock
        </Label>
        <Label x={532} y={268} anchor="start" size={16} color="#fdba74">
          Outer core
        </Label>
        <Label x={532} y={286} anchor="start" size={12}>
          melted metal
        </Label>
        <Label x={532} y={312} anchor="start" size={16} color="#fde68a">
          Inner core
        </Label>
        <Label x={532} y={330} anchor="start" size={12}>
          solid metal
        </Label>
        <ellipse
          cx={right}
          cy={CY}
          rx={R * turn * 0.955}
          ry={R * 0.955}
          fill="none"
          stroke="#fde047"
          strokeWidth="3"
          strokeDasharray="7 5"
        />
      </g>
    </g>
  )
}

export const layersScene: PlateScene = {
  title: "Inside Earth",
  seconds: 7,
  captions: [
    { from: 0, text: "Here is Earth from the outside." },
    { from: 0.12, text: "Imagine cracking it down the middle." },
    { from: 0.4, text: "The two halves open up." },
    {
      from: 0.74,
      text: "Inside are layers: crust, mantle, and a core of metal.",
    },
  ],
  Scene: LayersScene,
}
