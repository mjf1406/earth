import type { HalfShape } from "@/lib/earth/half-marks"

const SHAPE_POINTS: Record<HalfShape, string> = {
  "triangle-up": "12,2 22,20 2,20",
  "triangle-down": "2,4 22,4 12,22",
  "triangle-left": "20,2 20,22 3,12",
  "triangle-right": "4,2 21,12 4,22",
}

export function HalfMark({
  shape,
  color,
  className,
}: {
  shape: HalfShape
  color: string
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points={SHAPE_POINTS[shape]}
        fill={color}
        stroke="#0f172a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function halfMarkSvg(shape: HalfShape, color: string) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("width", "28")
  svg.setAttribute("height", "28")
  svg.setAttribute("aria-hidden", "true")
  const polygon = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "polygon"
  )
  polygon.setAttribute("points", SHAPE_POINTS[shape])
  polygon.setAttribute("fill", color)
  polygon.setAttribute("stroke", "#0f172a")
  polygon.setAttribute("stroke-width", "1.6")
  polygon.setAttribute("stroke-linejoin", "round")
  svg.append(polygon)
  return svg
}
