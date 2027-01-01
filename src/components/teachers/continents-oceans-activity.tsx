import { useMemo, useState } from "react"

import { ContinentsOceansSheet } from "@/components/teachers/continents-oceans-sheet"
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
import {
  CONTINENT_MODEL_LABELS,
  CONTINENT_MODEL_ORDER,
  type ContinentModelId,
} from "@/lib/earth/continents"
import type {
  ColorKeyMode,
  LabelStyle,
  MapStyle,
} from "@/lib/teachers/continents-oceans"

export function ContinentsOceansActivity() {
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
  const [includeContinents, setIncludeContinents] = useState(true)
  const [includeOceans, setIncludeOceans] = useState(true)
  const [model, setModel] = useState<ContinentModelId>("seven")
  const [labels, setLabels] = useState<LabelStyle>("numbers")
  const [wordBank, setWordBank] = useState(true)
  const [mapStyle, setMapStyle] = useState<MapStyle>("filled")
  const [colorKey, setColorKey] = useState<ColorKeyMode>("assigned")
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
      countries: load.countries,
      includeContinents,
      includeOceans,
      model,
      labels,
      wordBank,
      mapStyle,
      colorKey,
    }
  }, [
    colorKey,
    includeContinents,
    includeOceans,
    labels,
    load,
    mapStyle,
    model,
    page,
    wordBank,
  ])

  const toggleInclude = (kind: "continents" | "oceans", checked: boolean) => {
    if (kind === "continents") {
      if (!checked && !includeOceans) return
      setIncludeContinents(checked)
      return
    }
    if (!checked && !includeContinents) return
    setIncludeOceans(checked)
  }

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">
          Continents and oceans
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print a world map and label the continents, the oceans, or both.
          Outline mode leaves the regions blank so students can color them.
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
        title="Include"
        description="Keep at least one group on the sheet. Dashed lines show where the chosen continents meet on land."
      >
        <label className="flex items-center gap-2 text-sm text-sidebar-foreground">
          <input
            type="checkbox"
            checked={includeContinents}
            onChange={(event) =>
              toggleInclude("continents", event.target.checked)
            }
          />
          Continents
        </label>
        <label className="flex items-center gap-2 text-sm text-sidebar-foreground">
          <input
            type="checkbox"
            checked={includeOceans}
            onChange={(event) => toggleInclude("oceans", event.target.checked)}
          />
          Oceans
        </label>
      </SidebarField>
      <SidebarField
        title="Continent model"
        description="Choose how many continents the class is using. In the 5-continent model, Antarctica is drawn but not numbered."
      >
        <SegmentedToggle
          label="Continent model"
          value={model}
          onChange={setModel}
          options={CONTINENT_MODEL_ORDER.map((id) => ({
            value: id,
            label: CONTINENT_MODEL_LABELS[id],
          }))}
        />
      </SidebarField>
      <SidebarField
        title="Map"
        description="Filled keeps the usual land and ocean colors. Outline prints blank regions for coloring with markers or colored pencils."
      >
        <SegmentedToggle
          label="Map"
          value={mapStyle}
          onChange={setMapStyle}
          options={[
            { value: "filled", label: "Filled" },
            { value: "outline", label: "Outline" },
          ]}
        />
      </SidebarField>
      {mapStyle === "outline" ? (
        <SidebarField
          title="Color key"
          description="Assigned names a marker or colored-pencil color for each place. Students choose leaves a blank so each student can pick colors."
        >
          <SegmentedToggle
            label="Color key"
            value={colorKey}
            onChange={setColorKey}
            options={[
              { value: "assigned", label: "Assigned" },
              { value: "choose", label: "Students choose" },
            ]}
          />
        </SidebarField>
      ) : null}
      <SidebarField
        title="Labels"
        description="Match the numbers puts a number on the map and a blank beside that number. Write on the map asks students to write each name in place."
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
        description="Print the names students can use."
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
        description="Off prints the student sheet. On also prints a second page with the names filled in and the continents colored."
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
          <ContinentsOceansSheet {...sheetProps} preview />
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Continents and oceans"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.continents-oceans"
      />
      {canPrint && sheetProps ? (
        <PrintPortal page={sheetProps.page}>
          <ContinentsOceansSheet {...sheetProps} />
          {answerKey ? (
            <ContinentsOceansSheet {...sheetProps} answerKey />
          ) : null}
        </PrintPortal>
      ) : null}
    </>
  )
}
