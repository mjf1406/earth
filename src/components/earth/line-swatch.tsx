import type { NamedLineStyle } from "@/lib/earth/named-lines"

export function LineSwatch({ style }: { style: NamedLineStyle }) {
  if (!style.dashed) {
    return (
      <span
        className={
          style.thick ? "h-1 w-6 shrink-0 rounded-full" : "h-0.5 w-6 shrink-0"
        }
        style={{ background: style.color }}
      />
    )
  }

  const dash = style.legendDashPx
  const gap = style.legendGapPx
  return (
    <span
      className="h-0.5 w-6 shrink-0"
      style={{
        background: `repeating-linear-gradient(90deg, ${style.color} 0 ${dash}px, transparent ${dash}px ${dash + gap}px)`,
      }}
    />
  )
}
