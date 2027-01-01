import { useMemo, useState } from "react"

import {
  FloorMapDrawing,
  FloorMapKeySheet,
  FloorMapLabelsSheet,
  FloorMapTileSheet,
} from "@/components/teachers/floor-map-sheet"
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
  DEFAULT_FLOOR_GRID,
  FLOOR_GRID_ORDER,
  FLOOR_GRIDS,
  floorLabelCards,
  floorTiles,
  formatFloorSize,
  overviewBox,
  overviewProjection,
  packLabelCards,
  tileRangeLabel,
  type FloorGridId,
} from "@/lib/teachers/floor-map"

export function FloorMapActivity() {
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
  const [gridId, setGridId] = useState<FloorGridId>(DEFAULT_FLOOR_GRID)
  const [colored, setColored] = useState(false)
  const [showKey, setShowKey] = useState(true)
  const [selectedId, setSelectedId] = useState("0-0")
  const [reload, setReload] = useState(0)
  const load = useEarthMapData(reload)
  const grid = FLOOR_GRIDS[gridId]
  const tiles = useMemo(() => floorTiles(grid), [grid])
  const selected = tiles.find((tile) => tile.id === selectedId) ?? tiles[0]!
  const labelPages = page ? packLabelCards(floorLabelCards(grid), page) : []
  const canPrint = load.status === "ready" && page != null && !customError

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">Giant floor map</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print one tile per student. Each tile shows coastlines and its
          latitude and longitude range. The class colors the tiles and assembles
          the world on the floor.
        </p>
      </div>
      <SidebarField
        title="Tiles"
        description="Fewer, larger tiles are easier for younger students. 24 tiles is the default."
      >
        <SegmentedToggle
          label="Tiles"
          value={gridId}
          onChange={(value) => {
            setGridId(value)
            setSelectedId("0-0")
          }}
          options={FLOOR_GRID_ORDER.map((id) => ({
            value: id,
            label: id,
          }))}
        />
      </SidebarField>
      <SidebarField
        title="Coloring"
        description="Outline only leaves land and water blank for students to color."
      >
        <SegmentedToggle
          label="Coloring"
          value={colored ? "colored" : "outline"}
          onChange={(value) => setColored(value === "colored")}
          options={[
            { value: "outline", label: "Outline only" },
            { value: "colored", label: "Pre-colored" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Answer key"
        description="Print the assembled world with the grid and each tile range."
      >
        <SegmentedToggle
          label="Answer key"
          value={showKey ? "on" : "off"}
          onChange={(value) => setShowKey(value === "on")}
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
        description="Match the paper in the printer. Larger paper makes a larger floor map."
      />
      {page ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Assembled floor size about {formatFloorSize(grid, page, units)}.
        </p>
      ) : null}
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
        Choose the same paper size and print at 100%. Click a tile on the
        overview to preview it.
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
        <div className="w-full max-w-5xl bg-white p-3 shadow-lg">
          <FloorMapOverview
            page={page}
            gridId={gridId}
            land={load.land}
            lakes={load.lakes}
            selectedId={selected.id}
            onSelect={setSelectedId}
          />
        </div>
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <FloorMapTileSheet
            page={page}
            grid={grid}
            tile={selected}
            land={load.land}
            lakes={load.lakes}
            colored={colored}
            preview
          />
        </div>
        {labelPages[0] ? (
          <div className="w-full max-w-5xl bg-white shadow-lg">
            <FloorMapLabelsSheet page={page} cards={labelPages[0]} preview />
          </div>
        ) : null}
        {showKey ? (
          <div className="w-full max-w-5xl bg-white shadow-lg">
            <FloorMapKeySheet
              page={page}
              grid={grid}
              land={load.land}
              lakes={load.lakes}
              preview
            />
          </div>
        ) : null}
      </div>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Giant floor map"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.floor-map"
      />
      {canPrint && page && load.status === "ready" ? (
        <PrintPortal page={page}>
          {tiles.map((tile) => (
            <FloorMapTileSheet
              key={tile.id}
              page={page}
              grid={grid}
              tile={tile}
              land={load.land}
              lakes={load.lakes}
              colored={colored}
            />
          ))}
          {labelPages.map((cards, index) => (
            <FloorMapLabelsSheet
              key={`labels-${index}`}
              page={page}
              cards={cards}
            />
          ))}
          {showKey ? (
            <FloorMapKeySheet
              page={page}
              grid={grid}
              land={load.land}
              lakes={load.lakes}
            />
          ) : null}
        </PrintPortal>
      ) : null}
    </>
  )
}

function FloorMapOverview({
  page,
  gridId,
  land,
  lakes,
  selectedId,
  onSelect,
}: {
  page: NonNullable<ReturnType<typeof usePageSize>["page"]>
  gridId: FloorGridId
  land: Parameters<typeof FloorMapKeySheet>[0]["land"]
  lakes: Parameters<typeof FloorMapKeySheet>[0]["lakes"]
  selectedId: string
  onSelect: (id: string) => void
}) {
  const grid = FLOOR_GRIDS[gridId]
  const box = overviewBox(page)
  const projection = overviewProjection(box)
  const tiles = floorTiles(grid)

  return (
    <svg
      viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
      width="100%"
      role="img"
      aria-label="Floor map overview"
    >
      <FloorMapDrawing
        box={box}
        projection={projection}
        land={land}
        lakes={lakes}
        colored
      />
      {tiles.map((tile) => {
        const nw = projection([tile.lonMin, tile.latMax])
        const se = projection([tile.lonMax, tile.latMin])
        if (!nw || !se) return null
        const selected = tile.id === selectedId
        return (
          <rect
            key={tile.id}
            x={nw[0]}
            y={nw[1]}
            width={se[0] - nw[0]}
            height={se[1] - nw[1]}
            fill={selected ? "rgb(37 99 235 / 0.18)" : "transparent"}
            stroke={selected ? "#1d4ed8" : "#334155"}
            strokeWidth={selected ? 0.8 : 0.35}
            className="cursor-pointer"
            onClick={() => onSelect(tile.id)}
          >
            <title>{tileRangeLabel(tile)}</title>
          </rect>
        )
      })}
    </svg>
  )
}
