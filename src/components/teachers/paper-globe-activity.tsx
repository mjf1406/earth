import { useEffect, useMemo, useRef, useState } from "react"

import {
  PaperGlobeSheet,
  type LabelStyle,
} from "@/components/teachers/paper-globe-sheet"
import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import { fetchLakes, fetchLand, type LandPolygon } from "@/lib/earth/land"
import type { NamedLineId } from "@/lib/earth/geo-math"
import { NAMED_LINE_ORDER } from "@/lib/earth/named-lines"
import { createPaperGlobeDrawer } from "@/lib/earth/paper-globe/drawing-client"
import type { PaperGlobeDrawing } from "@/lib/earth/paper-globe/drawing"
import { buildNet, fitNet } from "@/lib/earth/paper-globe/net"
import {
  formatLength,
  scaleBar,
  type PageSize,
} from "@/lib/earth/paper-globe/page-size"
import { PRINT_LINES } from "@/lib/earth/paper-globe/print-lines"
import type { SolidId } from "@/lib/earth/paper-globe/solids"

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; land: LandPolygon[]; lakes: LandPolygon[] }

function pageKey(solidId: SolidId, page: PageSize) {
  return `${solidId}:${page.widthMm}:${page.heightMm}`
}

export function PaperGlobeActivity() {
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
  const [solidId, setSolidId] = useState<SolidId>("icosahedron")
  const [labels, setLabels] = useState<LabelStyle>("numbers")
  const [answerKey, setAnswerKey] = useState(false)
  const [visibleLineIds, setVisibleLineIds] =
    useState<NamedLineId[]>(NAMED_LINE_ORDER)
  const [load, setLoad] = useState<LoadState>({ status: "loading" })
  const [reload, setReload] = useState(0)
  const [drawing, setDrawing] = useState<PaperGlobeDrawing | null>(null)
  const [drawingKey, setDrawingKey] = useState<string | null>(null)
  const [drawingLines, setDrawingLines] = useState<string>("")
  const drawerRef = useRef<ReturnType<typeof createPaperGlobeDrawer> | null>(
    null
  )
  const builtKeyRef = useRef<string | null>(null)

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

  useEffect(() => {
    const drawer = createPaperGlobeDrawer()
    drawerRef.current = drawer
    return () => {
      drawer.dispose()
      drawerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (load.status !== "ready") return
    drawerRef.current?.setLand(load.land, load.lakes)
    builtKeyRef.current = null
  }, [load])

  const fitted = useMemo(() => {
    if (!page) return null
    return fitNet(buildNet(solidId), page)
  }, [page, solidId])
  const currentKey = page ? pageKey(solidId, page) : null
  const lineKey = visibleLineIds.join(",")

  useEffect(() => {
    const drawer = drawerRef.current
    if (!drawer || load.status !== "ready" || !page || !currentKey) return
    let cancelled = false
    const job =
      builtKeyRef.current === currentKey
        ? drawer.setLines(visibleLineIds)
        : drawer.build({
            solidId,
            page,
            lineIds: visibleLineIds,
          })
    job
      .then((next) => {
        if (cancelled) return
        builtKeyRef.current = currentKey
        setDrawing(next)
        setDrawingKey(currentKey)
        setDrawingLines(lineKey)
      })
      .catch(() => {
        if (!cancelled && builtKeyRef.current !== currentKey) {
          setDrawing(null)
          setDrawingKey(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [currentKey, lineKey, load.status, page, solidId, visibleLineIds])

  const drawingMatches =
    drawing != null && drawingKey === currentKey && drawingLines === lineKey
  const canPrint = load.status === "ready" && drawingMatches && !customError

  const printSheet = () => {
    if (!canPrint) return
    window.print()
  }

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
        <h2 className="font-heading text-lg font-semibold">Paper globe</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print a fold-up globe and label the imaginary lines.
        </p>
      </div>
      <SidebarField
        title="Shape"
        description="Icosahedron has 20 triangles. Dodecahedron has 12 pentagons and keeps each polar circle on one face. Octahedron has 8 triangles, so it is the easiest to cut and fold, but land stretches more near the corners."
      >
        <SegmentedToggle
          label="Shape"
          value={solidId}
          onChange={setSolidId}
          options={[
            { value: "icosahedron", label: "Icosahedron" },
            { value: "dodecahedron", label: "Dodecahedron" },
            { value: "octahedron", label: "Octahedron" },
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
      <SidebarField
        title="Labels"
        description="Match the numbers puts a number on each printed line and a blank beside that number. Write on the globe asks students to write each name next to the line."
      >
        <SegmentedToggle
          label="Labels"
          value={labels}
          onChange={setLabels}
          options={[
            { value: "numbers", label: "Match the numbers" },
            { value: "write", label: "Write on the globe" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Answer key"
        description="Off prints the student sheet. On also prints a second page with every line name filled in."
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
      {fitted ? (
        <p className="text-sm text-muted-foreground">
          Finished globe about {formatLength(fitted.finishedMm, units)} across
          the flat faces.
        </p>
      ) : null}
      <Button type="button" disabled={!canPrint} onClick={printSheet}>
        Print
      </Button>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Choose the same paper size and print at 100%. Check that the ruler
        measures {scaleBar(units).label}.
      </p>
    </div>
  )

  const visual =
    load.status === "loading" ? (
      <p className="p-6 text-sm text-white">Loading the globe…</p>
    ) : load.status === "error" ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not load Earth.</p>
        <Button type="button" onClick={() => setReload((value) => value + 1)}>
          Retry
        </Button>
      </div>
    ) : drawing ? (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <PaperGlobeSheet
            drawing={drawing}
            labels={labels}
            visibleLineIds={visibleLineIds}
            units={units}
            preview
          />
        </div>
      </div>
    ) : page ? (
      <p className="p-6 text-sm text-white">Drawing the globe…</p>
    ) : (
      <p className="p-6 text-sm text-white">Choose a valid page size.</p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Paper globe"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.paper-globe"
      />
      {canPrint && drawing && page ? (
        <PrintPortal page={page}>
          <PaperGlobeSheet
            drawing={drawing}
            labels={labels}
            visibleLineIds={visibleLineIds}
            units={units}
          />
          {answerKey ? (
            <PaperGlobeSheet
              drawing={drawing}
              labels={labels}
              visibleLineIds={visibleLineIds}
              units={units}
              answerKey
            />
          ) : null}
        </PrintPortal>
      ) : null}
    </>
  )
}
