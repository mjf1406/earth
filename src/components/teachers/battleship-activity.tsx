import { useEffect, useState } from "react"

import {
  BattleshipPiecesSheet,
  BattleshipPlayerSheet,
} from "@/components/teachers/battleship-sheet"
import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import type { AxisLabelMode, GridStep } from "@/lib/earth/battleship/board"
import { fetchLakes, fetchLand, type LandPolygon } from "@/lib/earth/land"

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; land: LandPolygon[]; lakes: LandPolygon[] }

export function BattleshipActivity() {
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
  const [step, setStep] = useState<GridStep>(30)
  const [labels, setLabels] = useState<AxisLabelMode>("filled")
  const [load, setLoad] = useState<LoadState>({ status: "loading" })
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoad({ status: "loading" })
    Promise.all([fetchLand(), fetchLakes().catch(() => [] as LandPolygon[])])
      .then(([land, lakes]) => {
        if (!cancelled) setLoad({ status: "ready", land, lakes })
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" })
      })
    return () => {
      cancelled = true
    }
  }, [reload])

  const canPrint = load.status === "ready" && page != null && !customError

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">
          Coordinate battleship
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print two folded player sheets and one pieces page. Partners hide
          ships on latitude and longitude crossings and call shots across the
          screen.
        </p>
      </div>
      <SidebarField
        title="Grid"
        description="30° is easier for younger students. 15° adds more crossings."
      >
        <SegmentedToggle
          label="Grid"
          value={String(step) as "30" | "15"}
          onChange={(value) => setStep(value === "15" ? 15 : 30)}
          options={[
            { value: "30", label: "30°" },
            { value: "15", label: "15°" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Axis labels"
        description="Filled prints the degrees. Blank leaves the axes for students to label."
      >
        <SegmentedToggle
          label="Axis labels"
          value={labels}
          onChange={setLabels}
          options={[
            { value: "filled", label: "Filled" },
            { value: "blank", label: "Blank" },
          ]}
        />
      </SidebarField>
      <PageSizeField
        preset={preset}
        onPresetChange={setPreset}
        customWidth={customWidth}
        onCustomWidthChange={setCustomWidth}
        customHeight={customHeight}
        onCustomHeightChange={setCustomHeight}
        customError={customError}
      />
      <Button
        type="button"
        disabled={!canPrint}
        onClick={() => {
          if (canPrint) window.print()
        }}
      >
        Print
      </Button>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Print two copies of the player sheet, or print once and photocopy.
        Choose the same paper size and print at 100%.
      </p>
    </div>
  )

  const visual =
    load.status === "loading" ? (
      <p className="p-6 text-sm text-white">Loading the maps…</p>
    ) : load.status === "error" ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not load Earth.</p>
        <Button type="button" onClick={() => setReload((value) => value + 1)}>
          Retry
        </Button>
      </div>
    ) : page ? (
      <div className="flex h-full flex-col items-center gap-4 overflow-auto p-4">
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <BattleshipPlayerSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            step={step}
            labels={labels}
            preview
          />
        </div>
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <BattleshipPiecesSheet page={page} step={step} preview />
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Coordinate battleship"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.battleship"
      />
      {canPrint && page && load.status === "ready" ? (
        <PrintPortal page={page}>
          <BattleshipPlayerSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            step={step}
            labels={labels}
          />
          <BattleshipPlayerSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            step={step}
            labels={labels}
          />
          <BattleshipPiecesSheet page={page} step={step} />
        </PrintPortal>
      ) : null}
    </>
  )
}
