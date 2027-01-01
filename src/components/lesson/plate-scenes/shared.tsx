import type { ComponentType } from "react"

export const SCENE_WIDTH = 640
export const SCENE_HEIGHT = 360

/** `t` runs from 0 (start of the story) to 1 (end of the story). */
export type SceneProps = { t: number }

export type PlateScene = {
  title: string
  seconds: number
  captions: Array<{ from: number; text: string }>
  Scene: ComponentType<SceneProps>
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

export function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount
}

/** Eased 0 to 1 progress of `t` between `start` and `end`. */
export function ramp(t: number, start: number, end: number) {
  const x = clamp01((t - start) / (end - start))
  return x * x * (3 - 2 * x)
}

export function fract(value: number) {
  return value - Math.floor(value)
}

/** SVG path through points sampled from `from` to `to`. */
export function profile(
  from: number,
  to: number,
  y: (x: number) => number,
  step = 4
) {
  const points: string[] = []
  for (let x = from; x < to; x += step) points.push(`${x},${y(x)}`)
  points.push(`${to},${y(to)}`)
  return points.join(" L")
}

/** Closed shape between a top edge and a bottom edge. */
export function band(
  from: number,
  to: number,
  top: (x: number) => number,
  bottom: (x: number) => number
) {
  const lower: string[] = [`${to},${bottom(to)}`]
  for (let x = to - 4; x > from; x -= 4) lower.push(`${x},${bottom(x)}`)
  lower.push(`${from},${bottom(from)}`)
  return `M${profile(from, to, top)} L${lower.join(" L")} Z`
}

export function Label({
  x,
  y,
  children,
  color = "#f8fafc",
  size = 15,
  anchor = "middle",
  opacity = 1,
}: {
  x: number
  y: number
  children: string
  color?: string
  size?: number
  anchor?: "start" | "middle" | "end"
  opacity?: number
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      fontSize={size}
      fontWeight="600"
      stroke="#07141f"
      strokeWidth="3.5"
      strokeLinejoin="round"
      paintOrder="stroke"
      opacity={opacity}
    >
      {children}
    </text>
  )
}

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  color = "#f8fafc",
  opacity = 1,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color?: string
  opacity?: number
}) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const length = Math.hypot(x2 - x1, y2 - y1)
  return (
    <g
      transform={`translate(${x1} ${y1}) rotate(${angle})`}
      opacity={opacity}
      stroke="#07141f"
      strokeWidth="1.5"
    >
      <path
        d={`M0,-4 H${length - 13} V-11 L${length},0 L${length - 13},11 V4 H0 Z`}
        fill={color}
      />
    </g>
  )
}
