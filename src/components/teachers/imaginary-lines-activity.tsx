import { useMemo, useState } from "react"

import { ImaginaryLinesSheet } from "@/components/teachers/imaginary-lines-sheet"
import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { useEarthMapData } from "@/components/teachers/use-earth-map-data"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import type { NamedLineId } from "@/lib/earth/geo-math"
import { NAMED_LINE_ORDER } from "@/lib/earth/named-lines"
import { PRINT_LINES } from "@/lib/earth/paper-globe/print-lines"
import type { LabelStyle, MapCenter } from "@/lib/teachers/imaginary-lines"

export function ImaginaryLinesActivity() {
  const {
    preset,
    setPreset,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    customError,
    page,
  } = usePageSize()
  const [visibleLineIds, setVisibleLineIds] =
    useState<NamedLineId[]>(NAMED_LINE_ORDER)
  const [labels, setLabels] = useState<LabelStyle>("numbers")
  const [wordBank, setWordBank] = useState(true)
  const [center, setCenter] = useState<MapCenter>("pacific")
  const [answerKey, setAnswerKey] = useState(false)
  const [reload, setReload] = useState(0)
  const load = useEarthMapData(reload)
  const canPrint = load.status === "ready" && page != null && !customError

  const sheetProps = useMemo(() => {
    if (load.status !== "ready" || !page) return null
    return {
      page,
      land: load.land,
      lakes: load.lakes,
      visibleLineIds,
      labels,
      wordBank,
      center,
    }
  }, [center, labels, load, page, visibleLineIds, wordBank])

  const toggleLine = (id: NamedLineId, checked: boolean) => {
    setVisibleLineIds((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return NAMED_LINE_ORDER.filter((lineId) => next.has(lineId))
    })
  }

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">Imaginary lines</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print a world map of the named lines. This sheet has no latitude or
          longitude grid.
        </p>
      </div>
      <PageSizeField
        preset={preset}
        onPresetChange={setPreset}
        customWidth={customWidth}
        onCustomWidthChange={setCustomWidth}
        customHeight={customHeight}
        onCustomHeightChange={setCustomHeight}
        customError={customError}
      />
      <SidebarField
        title="Map center"
        description="Pacific keeps the International Date Line in one piece. Atlantic centers the map on the prime meridian."
      >
        <SegmentedToggle
          label="Map center"
          value={center}
          onChange={setCenter}
          options={[
            { value: "pacific", label: "Pacific" },
            { value: "atlantic", label: "Atlantic" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Labels"
        description="Match the numbers puts a number on each printed line. Write on the map asks students to write each name next to the line."
      >
        <SegmentedToggle
          label="Labels"
          value={labels}
          onChange={setLabels}
          options={[
            { value: "numbers", label: "Match the numbers" },
            { value: "write", label: "Write on the map" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Word bank"
        description="Print the line names students can use."
      >
        <SegmentedToggle
          label="Word bank"
          value={wordBank ? "on" : "off"}
          onChange={(value) => setWordBank(value === "on")}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Answer key"
        description="Off prints the student sheet. On also prints a second page with every line drawn and named."
      >
        <SegmentedToggle
          label="Answer key"
          value={answerKey ? "on" : "off"}
          onChange={(value) => setAnswerKey(value === "on")}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Lines"
        description="Turn a line off to leave it blank so students can draw it and label it."
      >
        <div className="flex flex-col gap-1.5">
          {PRINT_LINES.map((line) => (
            <label
              key={line.id}
              className="flex items-center gap-2 text-sm text-sidebar-foreground"
            >
              <input
                type="checkbox"
                checked={visibleLineIds.includes(line.id)}
                onChange={(event) => toggleLine(line.id, event.target.checked)}
              />
              {line.label}
            </label>
          ))}
        </div>
      </SidebarField>
      <Button
        type="button"
        disabled={!canPrint}
        onClick={() => {
          if (canPrint) window.print()
        }}
      >
        Print
      </Button>
    </div>
  )

  const visual =
    load.status === "loading" ? (
      <p className="p-6 text-sm text-white">Loading the map…</p>
    ) : load.status === "error" ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not load Earth.</p>
        <Button type="button" onClick={() => setReload((value) => value + 1)}>
          Retry
        </Button>
      </div>
    ) : sheetProps ? (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <ImaginaryLinesSheet {...sheetProps} preview />
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Imaginary lines"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.imaginary-lines-sheet"
      />
      {canPrint && sheetProps ? (
        <PrintPortal page={sheetProps.page}>
          <ImaginaryLinesSheet {...sheetProps} />
          {answerKey ? <ImaginaryLinesSheet {...sheetProps} answerKey /> : null}
        </PrintPortal>
      ) : null}
    </>
  )
}
