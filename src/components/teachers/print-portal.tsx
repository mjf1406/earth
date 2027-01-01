import { createPortal } from "react-dom"
import type { ReactNode } from "react"

import type { PageSize } from "@/lib/teachers/page-size"

export function PrintPortal({
  page,
  children,
}: {
  page: PageSize
  children: ReactNode
}) {
  if (typeof document === "undefined") return null
  return createPortal(
    <div className="worksheet-print">
      <style>{`@page { size: ${page.widthMm}mm ${page.heightMm}mm; margin: 0; }`}</style>
      {children}
    </div>,
    document.body
  )
}
