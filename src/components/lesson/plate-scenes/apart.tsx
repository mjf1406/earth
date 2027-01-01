import {
  Arrow,
  band,
  clamp01,
  fract,
  Label,
  lerp,
  ramp,
  type PlateScene,
  type SceneProps,
} from "./shared"

const CENTER = 320
const SEA_LEVEL = 70
const FLOOR = 214
const THICKNESS = 56
const SPREAD = 150
const STRIPE = 30
const STRIPE_COLORS = ["#334155", "#64748b"]

function ApartScene({ t }: SceneProps) {
  const crack = ramp(t, 0.08, 0.2)
  const spread = clamp01((t - 0.2) / 0.74)
  const half = spread * SPREAD
  const height = 58 * ramp(t, 0.12, 0.6)
  const magma = ramp(t, 0.08, 0.26)

  const top = (x: number) => {
    const distance = Math.abs(x - CENTER)
    const rise = Math.pow(Math.max(0, 1 - distance / 170), 1.4) * height
    const rift = Math.max(0, 1 - distance / 14) * 18 * crack
    return FLOOR - rise + rift
  }
  const bottom = (x: number) => top(x) + THICKNESS

  // New floor is oldest far from the ridge and youngest beside it.
  const stripes: Array<{ from: number; to: number; color: string }> = []
  for (let index = 0; half - index * STRIPE > 0; index += 1) {
    const outer = half - index * STRIPE
    const inner = Math.max(0, outer - STRIPE)
    const color = STRIPE_COLORS[index % 2]!
    stripes.push({ from: CENTER - outer, to: CENTER - inner, color })
    stripes.push({ from: CENTER + inner, to: CENTER + outer, color })
  }

  const label = ramp(t, 0.55, 0.68)

  return (
    <g>
      <rect y={SEA_LEVEL} width="640" height={360 - SEA_LEVEL} fill="#12557a" />
      <path d={`M0 ${SEA_LEVEL} H640`} stroke="#7dd3fc" strokeWidth="3" />
      <path d={band(0, 640, bottom, () => 360)} fill="#9a3412" />

      {/* Hot rock rising under the crack */}
      <path
        d={`M${CENTER - 78} 360 Q${CENTER - 22} 320 ${CENTER} ${lerp(358, top(CENTER) + 4, magma)} Q${CENTER + 22} 320 ${CENTER + 78} 360 Z`}
        fill="#f97316"
      />
      {[0, 1, 2, 3].map((index) => {
        const rise = fract(t * 5 + index / 4)
        return (
          <circle
            key={index}
            cx={CENTER + Math.sin(index * 2.4) * 16 * (1 - rise)}
            cy={lerp(354, top(CENTER) + 20, rise)}
            r={5}
            fill="#fde047"
            opacity={magma * (1 - rise * 0.5)}
          />
        )
      })}

      {/* Old floor, carried away to each side */}
      <path d={band(0, CENTER - half, top, bottom)} fill="#78716c" />
      <path d={band(CENTER + half, 640, top, bottom)} fill="#78716c" />
      {stripes.map((stripe) =>
        stripe.to - stripe.from > 0.5 ? (
          <path
            key={`${stripe.from < CENTER ? "w" : "e"}${stripe.from}`}
            d={band(stripe.from, stripe.to, top, bottom)}
            fill={stripe.color}
          />
        ) : null
      )}

      {crack > 0 ? (
        <path
          d={`M${CENTER} ${top(CENTER) - 2} l${-4 * crack} 20 l${7 * crack} 17 l${-3 * crack} 22`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth={3 + 3 * crack}
          strokeLinejoin="round"
          opacity={crack}
        />
      ) : null}

      {/* A rock on each old plate, to show it travelling */}
      {([-1, 1] as const).map((side) => {
        const x = CENTER + side * (half + 40)
        return (
          <g key={side}>
            <circle cx={x} cy={top(x) - 7} r="8" fill="#fde047" />
            <Arrow
              x1={CENTER + side * (half + 22)}
              y1={bottom(x) + 22}
              x2={CENTER + side * (half + 92)}
              y2={bottom(x) + 22}
              opacity={ramp(t, 0.18, 0.26)}
            />
          </g>
        )
      })}

      <g opacity={label}>
        <path
          d={`M${CENTER} 126 V${top(CENTER) - 24}`}
          stroke="#f8fafc"
          strokeWidth="1.5"
        />
        <Label x={CENTER} y={118} size={19} color="#fde047">
          Mid-ocean ridge
        </Label>
      </g>
      <g opacity={ramp(t, 0.68, 0.8)}>
        <path
          d={`M${CENTER - half} 298 v8 H${CENTER + half} v-8`}
          fill="none"
          stroke="#f8fafc"
          strokeWidth="2"
        />
        <Label x={CENTER} y={328}>
          New ocean floor
        </Label>
      </g>
      <Label x={60} y={58} anchor="start" size={13} color="#7dd3fc">
        Ocean
      </Label>
      <Label x={70} y={344} size={13} color="#fed7aa">
        Mantle
      </Label>
    </g>
  )
}

export const apartScene: PlateScene = {
  title: "How a mid-ocean ridge forms",
  seconds: 9,
  captions: [
    { from: 0, text: "Start: the sea floor is joined together." },
    { from: 0.08, text: "It cracks, and melted rock rises." },
    {
      from: 0.22,
      text: "The sides pull apart. The rock cools into new floor.",
    },
    { from: 0.65, text: "The newest floor piles into a long mountain ridge." },
  ],
  Scene: ApartScene,
}
