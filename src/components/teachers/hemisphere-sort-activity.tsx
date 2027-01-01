import { useState } from "react"

import { HemisphereSortSheet } from "@/components/teachers/hemisphere-sort-sheet"
import {
  useWorksheetActivityState,
  WorksheetActivityShell,
} from "@/components/teachers/worksheet-activity-shell"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import {
  CONTINENT_MODEL_LABELS,
  CONTINENT_MODEL_ORDER,
  DEFAULT_CONTINENT_MODEL,
  type ContinentModelId,
} from "@/lib/earth/continents"

export function HemisphereSortActivity() {
  const state = useWorksheetActivityState()
  const [model, setModel] = useState<ContinentModelId>(DEFAULT_CONTINENT_MODEL)
  const canPrint =
    state.load.status === "ready" && state.page != null && !state.customError

  const sheet =
    state.load.status === "ready" && state.page ? (
      <HemisphereSortSheet
        page={state.page}
        land={state.load.land}
        lakes={state.load.lakes}
        model={model}
        preview
      />
    ) : null

  return (
    <WorksheetActivityShell
      title="Hemisphere sort"
      heading="Hemisphere sort"
      description="Shade the hemispheres, then mark which hemispheres each continent belongs to. A continent that only crosses a line by a little is marked a little."
      sidebarStorageKey="earthy.sidebar.hemisphere-sort"
      pageSize={state}
      answerKey={state.answerKey}
      onAnswerKeyChange={state.setAnswerKey}
      answerKeyDescription="Off prints the student sheet. On also prints a second page with the hemispheres shaded and every table cell filled in."
      extraControls={
        <SidebarField
          title="Continent model"
          description="Choose how many continents the class is using. Combined continents keep a hemisphere if any member reaches it."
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
            <HemisphereSortSheet
              page={state.page}
              land={state.load.land}
              lakes={state.load.lakes}
              model={model}
            />
            {state.answerKey ? (
              <HemisphereSortSheet
                page={state.page}
                land={state.load.land}
                lakes={state.load.lakes}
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
