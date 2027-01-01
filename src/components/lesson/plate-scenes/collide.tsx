import {
  Arrow,
  band,
  Label,
  lerp,
  ramp,
  type PlateScene,
  type SceneProps,
} from "./shared"

const SEAM = 344
const GROUND = 204
const DEPTH = 78

function CollideScene({ t }: SceneProps) {
  const approach = ramp(t, 0.05, 0.42)
  const crumple = ramp(t, 0.42, 0.9)
  const indiaEdge = lerp(196, SEAM, approach)
  const shift = indiaEdge - SEAM

  const uplift = (x: number) => {
    const reach = Math.max(0, 1 - Math.abs(x - SEAM) / 190)
    const folds = 0.62 + 0.38 * Math.abs(Math.cos((x - SEAM - 14) / 23))
    return crumple * 128 * Math.pow(reach, 1.25) * folds
  }
  /** One rock layer. `depth` is how far below the surface it starts. */
  const layer = (depth: number) => (x: number) =>
    GROUND + depth - uplift(x) * (1 - depth / (DEPTH * 1.3))

  const blocks = [
    { from: -10, to: indiaEdge, colors: ["#d97706", "#b45309", "#92400e"] },
    { from: SEAM, to: 650, colors: ["#a3a380", "#8a7f5c", "#6f6244"] },
  ]

  return (
    <g>
      <rect y="262" width="640" height="98" fill="#9a3412" />

      {/* The sea between them, which gets squeezed shut */}
      {approach < 1 ? (
        <g>
          <rect
            x={indiaEdge}
            y={GROUND + 10}
            width={SEAM - indiaEdge}
            height="38"
            fill="#1478a8"
          />
          <rect
            x={indiaEdge}
            y={GROUND + 48}
            width={SEAM - indiaEdge}
            height="16"
            fill="#475569"
          />
        </g>
      ) : null}

      {blocks.map((block) => (
        <g key={block.from}>
          {[0, 26, 52].map((depth, index) => (
            <path
              key={depth}
              d={band(
                block.from,
                block.to,
                layer(depth),
                index === 2
                  ? (x) => GROUND + DEPTH + uplift(x) * 0.34
                  : layer(depth + 26)
              )}
              fill={block.colors[index]}
            />
          ))}
        </g>
      ))}

      {/* Snow on the highest peaks */}
      <defs>
        <clipPath id="plate-snow-line">
          <rect width="640" height="122" />
        </clipPath>
      </defs>
      <path
        clipPath="url(#plate-snow-line)"
        d={band(240, 450, layer(0), (x) => layer(0)(x) + 30)}
        fill="#f1f5f9"
      />

      {/* A village riding on India */}
      <g transform={`translate(${104 + shift * 0.35} ${layer(0)(104)})`}>
        <path d="M-10 0 V-12 L0 -20 L10 -12 V0 Z" fill="#fef3c7" />
        <path d="M14 0 V-9 L21 -15 L28 -9 V0 Z" fill="#fef3c7" />
      </g>

      <Arrow x1={40} y1={318} x2={170} y2={318} />
      <Arrow x1={600} y1={318} x2={520} y2={318} />
      <Label x={104} y={348}>
        India
      </Label>
      <Label x={560} y={348}>
        Asia
      </Label>
      <Label x={SEAM} y={40} size={19} opacity={ramp(t, 0.72, 0.86)}>
        Himalayas
      </Label>
      <Label
        x={(indiaEdge + SEAM) / 2}
        y={196}
        size={13}
        color="#7dd3fc"
        opacity={1 - ramp(t, 0.18, 0.3)}
      >
        Sea
      </Label>
    </g>
  )
}

export const collideScene: PlateScene = {
  title: "India crashing into Asia",
  seconds: 9,
  captions: [
    { from: 0, text: "Long ago, a sea lay between India and Asia." },
    { from: 0.16, text: "India moved north, and the sea closed." },
    { from: 0.42, text: "Crash! The rock layers bend and fold." },
    { from: 0.75, text: "The crust is pushed high, and also deep." },
  ],
  Scene: CollideScene,
}
