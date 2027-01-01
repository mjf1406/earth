import { useEffect, useMemo, useState } from "react"

import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import {
  TrueSizeMatSheet,
  TrueSizePiecesSheet,
} from "@/components/teachers/true-size-sheet"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import { fetchCountries, type CountryFeature } from "@/lib/earth/countries"
import { fetchLakes, fetchLand, type LandPolygon } from "@/lib/earth/land"
import { trueSizePieces } from "@/lib/earth/true-size/pieces"

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready"
      land: LandPolygon[]
      lakes: LandPolygon[]
      countries: CountryFeature[]
    }

export function TrueSizeActivity() {
  const {
    units,
    preset,
    setPreset,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    customError,
    page,
  } = usePageSize()
  const [showNames, setShowNames] = useState(true)
  const [showAreas, setShowAreas] = useState(true)
  const [load, setLoad] = useState<LoadState>({ status: "loading" })
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoad({ status: "loading" })
    Promise.all([
      fetchLand(),
      fetchLakes().catch(() => [] as LandPolygon[]),
      fetchCountries(),
    ])
      .then(([land, lakes, countries]) => {
        if (!cancelled) {
          setLoad({ status: "ready", land, lakes, countries })
        }
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" })
      })
    return () => {
      cancelled = true
    }
  }, [reload])

  const pieces = useMemo(() => {
    if (load.status !== "ready") return []
    return trueSizePieces(load.countries)
  }, [load])

  const canPrint =
    load.status === "ready" && page != null && !customError && pieces.length > 0

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">
          True-size cutouts
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print a Mercator map and cut out land shapes drawn at the true
          equatorial scale. Lay the pieces on the map to see how much Mercator
          stretches land away from the equator.
        </p>
      </div>
      <SidebarField
        title="Piece names"
        description="Print the name above each cutout, or leave it blank."
      >
        <SegmentedToggle
          label="Piece names"
          value={showNames ? "on" : "off"}
          onChange={(value) => setShowNames(value === "on")}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Area labels"
        description="Print each piece’s area under the cutout."
      >
        <SegmentedToggle
          label="Area labels"
          value={showAreas ? "on" : "off"}
          onChange={(value) => setShowAreas(value === "on")}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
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
        description="Match the paper in the printer. A3 gives larger pieces that are easier to cut. Custom width and height use the current units."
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
        Choose the same paper size and print at 100%. Cut out the pieces and lay
        them on the Mercator map.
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
          <TrueSizeMatSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            preview
          />
        </div>
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <TrueSizePiecesSheet
            page={page}
            pieces={pieces}
            showNames={showNames}
            showAreas={showAreas}
            units={units}
            preview
          />
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="True-size cutouts"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.true-size"
      />
      {canPrint && page && load.status === "ready" ? (
        <PrintPortal page={page}>
          <TrueSizeMatSheet page={page} land={load.land} lakes={load.lakes} />
          <TrueSizePiecesSheet
            page={page}
            pieces={pieces}
            showNames={showNames}
            showAreas={showAreas}
            units={units}
          />
        </PrintPortal>
      ) : null}
    </>
  )
}
