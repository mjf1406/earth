import { ReadingKeyword } from "@/components/reading/reading-keyword"

const FACT_POPOVER_CLASS =
  "border border-sidebar-border bg-sidebar/95 text-sidebar-foreground backdrop-blur-sm"

export function MeasurementReading({
  reading,
  detail,
}: {
  reading: string
  detail: string
}) {
  return (
    <ReadingKeyword
      variant="inline"
      popoverContent={<p className="max-w-xs text-sm leading-snug">{detail}</p>}
      popoverContentProps={{
        side: "bottom",
        align: "start",
        className: FACT_POPOVER_CLASS,
      }}
    >
      {reading}
    </ReadingKeyword>
  )
}
