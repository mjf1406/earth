import {
  Arrow,
  Label,
  lerp,
  ramp,
  type PlateScene,
  type SceneProps,
} from "./shared"

const HOTSPOT_X = 250
const SEA = 168

function HotspotScene({ t }: SceneProps) {
  const travel = lerp(0, 210, t)
  const islands = [0, 1, 2, 3].map((index) => {
    const born = index * 0.22
    const age = Math.max(0, t - born)
    return {
      x: HOTSPOT_X + age * 210,
      size: lerp(28, 10, Math.min(1, age / 0.7)),
      visible: t >= born,
    }
  })

  return (
    <g>
      <rect y={SEA} width="640" height="192" fill="#12557a" />
      <path d={`M0 ${SEA} H640`} stroke="#7dd3fc" strokeWidth="3" />
      <path d="M0 250 H640 V360 H0 Z" fill="#9a3412" />
      <path
        d={`M${HOTSPOT_X} 340 Q${HOTSPOT_X - 18} 280 ${HOTSPOT_X} 250`}
        fill="none"
        stroke="#f97316"
        strokeWidth="10"
      />
      <circle cx={HOTSPOT_X} cy="248" r="10" fill="#fde047" />

      <path
        d={`M${40 + travel} 214 H${430 + travel} L${410 + travel} 250 H${60 + travel} Z`}
        fill="#57534e"
      />

      {islands.map((island, index) =>
        island.visible ? (
          <g key={index}>
            <path
              d={`M${island.x - island.size} ${SEA} L${island.x} ${SEA - island.size} L${island.x + island.size} ${SEA} Z`}
              fill="#78716c"
            />
          </g>
        ) : null
      )}

      <Arrow x1={470} y1={236} x2={560} y2={236} opacity={ramp(t, 0.1, 0.2)} />
      <Label x={HOTSPOT_X} y={40} size={18} color="#fde047">
        Hot spot
      </Label>
      <Label x={520} y={40} size={14} opacity={ramp(t, 0.7, 0.85)}>
        Oldest island
      </Label>
      <Label x={80} y={40} size={13} color="#7dd3fc">
        Ocean
      </Label>
    </g>
  )
}

export const hotspotScene: PlateScene = {
  title: "A plate moving over a hot spot",
  seconds: 10,
  captions: [
    { from: 0, text: "A hot spot stays in one place under the plate." },
    { from: 0.2, text: "Melted rock builds a volcano on the moving plate." },
    { from: 0.45, text: "The plate carries that island away." },
    {
      from: 0.7,
      text: "A new island grows. The oldest island is farthest away.",
    },
  ],
  Scene: HotspotScene,
}
