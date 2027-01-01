import { useEarthyPlacement } from "@/hooks/use-earthy-placement"
import {
  WORKSHEET_BRAND_GAP_MM,
  WORKSHEET_BRAND_LOGO_MM,
  worksheetBrand,
} from "@/lib/teachers/worksheet-brand"

const INK = "#1f2933"

export function WorksheetBrand({ x, y }: { x: number; y: number }) {
  const brand = worksheetBrand(useEarthyPlacement())
  const textX = WORKSHEET_BRAND_LOGO_MM + WORKSHEET_BRAND_GAP_MM

  return (
    <g transform={`translate(${x} ${y})`}>
      <image
        href={brand.logoSrc}
        width={WORKSHEET_BRAND_LOGO_MM}
        height={WORKSHEET_BRAND_LOGO_MM}
      />
      <text
        x={textX}
        y={4.2}
        fill={INK}
        fontSize="3.4"
        fontFamily="Oxanium, sans-serif"
      >
        {brand.name}
      </text>
      <text
        x={textX}
        y={8.2}
        fill={INK}
        fontSize="2.5"
        fontFamily="Space Grotesk, sans-serif"
      >
        {brand.site}
      </text>
    </g>
  )
}
