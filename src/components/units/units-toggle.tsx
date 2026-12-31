import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { useUnits } from "@/components/units/units-provider"

export function UnitsToggle({
  variant = "full",
}: {
  variant?: "full" | "compact"
}) {
  const { units, setUnits } = useUnits()
  const compact = variant === "compact"

  return (
    <SegmentedToggle
      value={units}
      onChange={setUnits}
      label="Units"
      size={compact ? "sm" : "default"}
      options={
        compact
          ? [
              { value: "metric", label: "km", ariaLabel: "Metric units" },
              { value: "imperial", label: "mi", ariaLabel: "Imperial units" },
            ]
          : [
              { value: "metric", label: "Metric" },
              { value: "imperial", label: "Imperial" },
            ]
      }
    />
  )
}
