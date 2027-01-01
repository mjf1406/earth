import {
  Arrow,
  fract,
  Label,
  lerp,
  ramp,
  type PlateScene,
  type SceneProps,
} from "./shared"

/** Middle of the ocean plate, drawn in the direction it travels. */
const SLAB = "M700 240 H440 C390 240 366 250 330 274 L190 370"
const PLATE_WIDTH = 36

function DiveScene({ t }: SceneProps) {
  const travel = t * 360
  const volcano = ramp(t, 0.3, 0.75)
  const peak = lerp(160, 92, volcano)
  const erupting = ramp(t, 0.72, 0.82)

  return (
    <g>
      <rect y="232" width="640" height="128" fill="#9a3412" />
      {/* Sea water, dipping into the trench */}
      <path
        d="M286 188 H640 V223 H440 C398 223 374 233 340 257 L300 200 Z"
        fill="#1478a8"
      />
      <path d="M312 188 H640" stroke="#7dd3fc" strokeWidth="3" />

      {/* Ocean plate: a conveyor belt that bends down into the mantle */}
      <path d={SLAB} fill="none" stroke="#475569" strokeWidth={PLATE_WIDTH} />
      <path
        d={SLAB}
        fill="none"
        stroke="#94a3b8"
        strokeWidth={PLATE_WIDTH - 12}
        strokeDasharray="16 44"
        strokeDashoffset={-travel}
      />

      {/* Continent sitting on top */}
      <path d="M0 166 H262 L296 184 L340 257 L230 333 H0 Z" fill="#a98762" />
      <path d="M0 166 H262 L296 184 L302 193 L258 180 H0 Z" fill="#65a30d" />

      {/* Melted rock rising to feed the volcano */}
      <path
        d={`M214 328 C190 290 206 240 196 200 L192 ${peak + 12}`}
        fill="none"
        stroke="#f97316"
        strokeWidth="5"
        strokeDasharray="1 1"
        pathLength={1}
        strokeDashoffset={1 - ramp(t, 0.18, 0.55)}
        opacity="0.55"
      />
      {[0, 1, 2, 3].map((index) => {
        const rise = fract(t * 4 + index / 4)
        return (
          <circle
            key={index}
            cx={lerp(214, 193, rise) + Math.sin(rise * 8 + index) * 6}
            cy={lerp(326, peak + 24, rise)}
            r={7 - rise * 3}
            fill="#fb923c"
            opacity={ramp(t, 0.18, 0.4)}
          />
        )
      })}

      {/* Volcano */}
      <path
        d={`M128 167 L182 ${peak} H202 L258 167 Z`}
        fill="#57534e"
        opacity="0.92"
      />
      <path d={`M192 ${peak + 3} L192 167`} stroke="#f97316" strokeWidth="6" />
      <g opacity={erupting}>
        <ellipse cx="192" cy={peak} rx="11" ry="4" fill="#fde047" />
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const life = fract(t * 9 + index / 6)
          const side = index % 2 === 0 ? 1 : -1
          return (
            <circle
              key={index}
              cx={192 + side * life * (14 + index * 5)}
              cy={peak - Math.sin(life * Math.PI * 0.75) * 40}
              r={4}
              fill={index % 3 === 0 ? "#fde047" : "#f97316"}
            />
          )
        })}
      </g>

      {/* Earthquakes where the two plates grind */}
      {[
        [324, 268, 0],
        [287, 294, 0.33],
        [250, 320, 0.66],
      ].map(([x, y, offset]) => {
        const pulse = fract(t * 5 + offset!)
        return (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={4 + pulse * 13}
            fill="none"
            stroke="#fb7185"
            strokeWidth="2.5"
            opacity={1 - pulse}
          />
        )
      })}

      <Arrow x1={590} y1={272} x2={510} y2={272} />
      <Arrow x1={320} y1={321} x2={272} y2={354} />
      <Label x={535} y={302}>
        Ocean plate
      </Label>
      <Label x={72} y={218}>
        Continent
      </Label>
      <path d="M345 150 V236" stroke="#f8fafc" strokeWidth="1.5" />
      <Label x={345} y={142} size={18} color="#fde047">
        Trench
      </Label>
      <Label
        x={192}
        y={42}
        size={18}
        color="#fdba74"
        opacity={ramp(t, 0.55, 0.7)}
      >
        Volcano
      </Label>
      <Label x={108} y={350} size={13} color="#fed7aa">
        Rock melts
      </Label>
      <Label x={560} y={176} size={13} color="#7dd3fc">
        Ocean
      </Label>
    </g>
  )
}

export const diveScene: PlateScene = {
  title: "An ocean plate diving under a continent",
  seconds: 10,
  captions: [
    { from: 0, text: "The ocean plate moves toward the continent." },
    { from: 0.18, text: "It bends and dives under. Deep down, rock melts." },
    { from: 0.5, text: "The melted rock rises and builds a volcano." },
    { from: 0.75, text: "A deep valley marks the spot where the plate dives." },
  ],
  Scene: DiveScene,
}
