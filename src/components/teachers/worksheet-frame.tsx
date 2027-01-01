import type { ReactNode } from "react"

import { WorksheetBrand } from "@/components/teachers/worksheet-brand"
import { BY_NC_ATTRIBUTION } from "@/lib/export/license"
import { PAGE_MARGIN_MM, type PageSize } from "@/lib/teachers/page-size"
import { WORKSHEET_BRAND_WIDTH_MM } from "@/lib/teachers/worksheet-brand"

const INK = "#1f2933"

export const WORKSHEET_LAND = "#d7efc8"
export const WORKSHEET_ICE = "#eef7fb"
export const WORKSHEET_OCEAN = "#d7eef8"
export const WORKSHEET_INK = INK
export const WORKSHEET_COAST = "#3f6b3a"

export function WorksheetFrame({
  page,
  title,
  answerKey = false,
  preview = false,
  ariaLabel,
  sheetNote,
  children,
}: {
  page: PageSize
  title: string
  answerKey?: boolean
  preview?: boolean
  ariaLabel: string
  sheetNote?: string
  children: ReactNode
}) {
  const heading = answerKey ? `${title} answer key` : title

  return (
    <svg
      className="worksheet-sheet"
      viewBox={`0 0 ${page.widthMm} ${page.heightMm}`}
      width={preview ? "100%" : `${page.widthMm}mm`}
      height={preview ? "auto" : `${page.heightMm}mm`}
      role="img"
      aria-label={ariaLabel}
    >
      <rect width={page.widthMm} height={page.heightMm} fill="#ffffff" />
      <text
        x={PAGE_MARGIN_MM}
        y={PAGE_MARGIN_MM + 5}
        fill={INK}
        fontSize="5"
        fontFamily="Oxanium, sans-serif"
      >
        {heading}
      </text>
      <text
        x={PAGE_MARGIN_MM}
        y={PAGE_MARGIN_MM + 11}
        fill={INK}
        fontSize="3.2"
        fontFamily="Space Grotesk, sans-serif"
      >
        Name ____________________ Date ____________
        {sheetNote ? `    ${sheetNote}` : ""}
      </text>
      <WorksheetBrand
        x={page.widthMm - PAGE_MARGIN_MM - WORKSHEET_BRAND_WIDTH_MM}
        y={PAGE_MARGIN_MM}
      />
      {children}
      <text
        x={PAGE_MARGIN_MM}
        y={page.heightMm - PAGE_MARGIN_MM - 3.5}
        fill={INK}
        fontSize="2.6"
        fontFamily="Space Grotesk, sans-serif"
      >
        {BY_NC_ATTRIBUTION}
      </text>
    </svg>
  )
}
