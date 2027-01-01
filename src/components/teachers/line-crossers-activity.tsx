import { useState } from "react"

import { LineCrossersSheet } from "@/components/teachers/line-crossers-sheet"
import { SidebarField } from "@/components/teachers/sidebar-field"
import {
  useWorksheetActivityState,
  WorksheetActivityShell,
} from "@/components/teachers/worksheet-activity-shell"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import {
  CONTINENT_MODEL_LABELS,
  CONTINENT_MODEL_ORDER,
  DEFAULT_CONTINENT_MODEL,
  type ContinentModelId,
} from "@/lib/earth/continents"
import {
  CROSSER_LINE_ORDER,
  CROSSER_LINE_TOGGLE_LABELS,
  type CrosserLineId,
} from "@/lib/teachers/line-crossers"

export function LineCrossersActivity() {
  const state = useWorksheetActivityState()
  const [line, setLine] = useState<CrosserLineId>("equator")
  const [model, setModel] = useState<ContinentModelId>(DEFAULT_CONTINENT_MODEL)
  const canPrint =
    state.load.status === "ready" && state.page != null && !state.customError

  const sheet =
    state.load.status === "ready" && state.page ? (
      <LineCrossersSheet
        page={state.page}
        land={state.load.land}
        lakes={state.load.lakes}
        line={line}
        model={model}
        preview
      />
    ) : null

  return (
    <WorksheetActivityShell
      title="Line crossers"
      heading="Line crossers"
      description="Trace one named line and list the continents and oceans it crosses, in order."
      sidebarStorageKey="earthy.sidebar.line-crossers"
      pageSize={state}
      answerKey={state.answerKey}
      onAnswerKeyChange={state.setAnswerKey}
      answerKeyDescription="Off prints the student sheet. On also prints a second page with every continent and ocean filled in."
      extraControls={
        <>
          <SidebarField
            title="Line"
            description="The equator is the default. Parallels are listed eastward from 180°. The prime meridian is listed from north to south."
          >
            <SegmentedToggle
              label="Line"
              value={line}
              onChange={setLine}
              options={CROSSER_LINE_ORDER.map((id) => ({
                value: id,
                label: CROSSER_LINE_TOGGLE_LABELS[id],
              }))}
            />
          </SidebarField>
          <SidebarField
            title="Continent model"
            description="Choose how many continents the class is using. Neighboring repeats after combining are listed once."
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
        </>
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
            <LineCrossersSheet
              page={state.page}
              land={state.load.land}
              lakes={state.load.lakes}
              line={line}
              model={model}
            />
            {state.answerKey ? (
              <LineCrossersSheet
                page={state.page}
                land={state.load.land}
                lakes={state.load.lakes}
                line={line}
                model={model}
                answerKey
              />
            ) : null}
          </>
        ) : null
      }
    />
  )
}
