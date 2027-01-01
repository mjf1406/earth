import { useState } from "react"

import { MapDetectiveSheet } from "@/components/teachers/map-detective-sheet"
import { SidebarField } from "@/components/teachers/sidebar-field"
import {
  useWorksheetActivityState,
  WorksheetActivityShell,
} from "@/components/teachers/worksheet-activity-shell"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import {
  DETECTIVE_COMPARE_LABELS,
  DETECTIVE_COMPARE_ORDER,
  type DetectiveCompareId,
} from "@/lib/teachers/map-detective"

export function MapDetectiveActivity() {
  const state = useWorksheetActivityState()
  const [compare, setCompare] = useState<DetectiveCompareId>("equal-earth")
  const canPrint =
    state.load.status === "ready" && state.page != null && !state.customError

  const sheet =
    state.load.status === "ready" && state.page ? (
      <MapDetectiveSheet
        page={state.page}
        land={state.load.land}
        lakes={state.load.lakes}
        countries={state.load.countries}
        compare={compare}
        units={state.units}
        preview
      />
    ) : null

  return (
    <WorksheetActivityShell
      title="Map detective"
      heading="Map detective"
      description="Compare Greenland and Africa on Mercator and on a second world map. Then write what each map keeps and what it changes."
      sidebarStorageKey="earthy.sidebar.map-detective"
      pageSize={state}
      answerKey={state.answerKey}
      onAnswerKeyChange={state.setAnswerKey}
      answerKeyDescription="Off prints the student sheet. On also prints a second page with every answer filled in."
      extraControls={
        <SidebarField
          title="Second map"
          description="Mercator stays on the left. Choose Equal Earth or Gall–Peters for the map on the right."
        >
          <SegmentedToggle
            label="Second map"
            value={compare}
            onChange={setCompare}
            options={DETECTIVE_COMPARE_ORDER.map((id) => ({
              value: id,
              label: DETECTIVE_COMPARE_LABELS[id],
            }))}
          />
        </SidebarField>
      }
      load={state.load}
      onRetry={() => state.setReload((value) => value + 1)}
      page={state.page}
      customError={state.customError}
      canPrint={canPrint}
      preview={sheet}
      print={
        state.load.status === "ready" && state.page ? (
          <>
            <MapDetectiveSheet
              page={state.page}
              land={state.load.land}
              lakes={state.load.lakes}
              countries={state.load.countries}
              compare={compare}
              units={state.units}
            />
            {state.answerKey ? (
              <MapDetectiveSheet
                page={state.page}
                land={state.load.land}
                lakes={state.load.lakes}
                countries={state.load.countries}
                compare={compare}
                units={state.units}
                answerKey
              />
            ) : null}
          </>
        ) : null
      }
    />
  )
}
