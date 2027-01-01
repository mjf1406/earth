import { useMemo, useState } from "react"

import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { Input } from "@/components/ui/input"
import { useUnits } from "@/components/units/units-provider"
import {
  customPageError,
  defaultPagePreset,
  inchesToMm,
  PAGE_PRESETS,
  type PagePresetId,
  type PageSize,
} from "@/lib/teachers/page-size"

function pageFromChoice(
  preset: PagePresetId,
  custom: PageSize | null
): PageSize | null {
  if (preset === "custom") return custom
  const size = PAGE_PRESETS[preset]
  return { widthMm: size.widthMm, heightMm: size.heightMm }
}

export function usePageSize() {
  const { units } = useUnits()
  const [preset, setPreset] = useState<PagePresetId>(() =>
    defaultPagePreset(units)
  )
  const [customWidth, setCustomWidth] = useState("")
  const [customHeight, setCustomHeight] = useState("")

  const customMm = useMemo(() => {
    const width = Number(customWidth)
    const height = Number(customHeight)
    if (!customWidth || !customHeight) return null
    return {
      widthMm: units === "imperial" ? inchesToMm(width) : width,
      heightMm: units === "imperial" ? inchesToMm(height) : height,
    }
  }, [customHeight, customWidth, units])

  const customError =
    preset === "custom"
      ? customMm
        ? customPageError(customMm.widthMm, customMm.heightMm)
        : "Enter a width and height."
      : null
  const page = useMemo(
    () => pageFromChoice(preset, customError ? null : customMm),
    [customError, customMm, preset]
  )

  return {
    units,
    preset,
    setPreset,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    customError,
    page,
  }
}

export function PageSizeField({
  preset,
  onPresetChange,
  customWidth,
  onCustomWidthChange,
  customHeight,
  onCustomHeightChange,
  customError,
  description = "Match the paper in the printer. Custom width and height use the current units.",
}: {
  preset: PagePresetId
  onPresetChange: (preset: PagePresetId) => void
  customWidth: string
  onCustomWidthChange: (value: string) => void
  customHeight: string
  onCustomHeightChange: (value: string) => void
  customError: string | null
  description?: string
}) {
  const { units } = useUnits()

  return (
    <SidebarField title="Page size" description={description}>
      <SegmentedToggle
        label="Page size"
        value={preset}
        onChange={onPresetChange}
        options={[
          { value: "letter", label: "Letter" },
          { value: "a4", label: "A4" },
          { value: "a3", label: "A3" },
          { value: "custom", label: "Custom" },
        ]}
      />
      {preset === "custom" ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">
            Width ({units === "imperial" ? "in" : "mm"})
            <Input
              className="mt-1"
              inputMode="decimal"
              value={customWidth}
              onChange={(event) => onCustomWidthChange(event.target.value)}
            />
          </label>
          <label className="text-sm">
            Height ({units === "imperial" ? "in" : "mm"})
            <Input
              className="mt-1"
              inputMode="decimal"
              value={customHeight}
              onChange={(event) => onCustomHeightChange(event.target.value)}
            />
          </label>
          {customError ? (
            <p className="col-span-2 text-sm text-destructive" role="alert">
              {customError}
            </p>
          ) : null}
        </div>
      ) : null}
    </SidebarField>
  )
}
