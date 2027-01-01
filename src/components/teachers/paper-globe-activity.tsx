import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"

import {
  PaperGlobeSheet,
  type LabelStyle,
} from "@/components/teachers/paper-globe-sheet"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { fetchLakes, fetchLand, type LandPolygon } from "@/lib/earth/land"
import type { NamedLineId } from "@/lib/earth/geo-math"
import { NAMED_LINE_ORDER } from "@/lib/earth/named-lines"
import { createPaperGlobeDrawer } from "@/lib/earth/paper-globe/drawing-client"
import type { PaperGlobeDrawing } from "@/lib/earth/paper-globe/drawing"
import { buildNet, fitNet } from "@/lib/earth/paper-globe/net"
import {
  customPageError,
  defaultPagePreset,
  formatLength,
  inchesToMm,
  PAGE_PRESETS,
  scaleBar,
  type PagePresetId,
  type PageSize,
} from "@/lib/earth/paper-globe/page-size"
import { PRINT_LINES } from "@/lib/earth/paper-globe/print-lines"
import type { SolidId } from "@/lib/earth/paper-globe/solids"
import { useUnits } from "@/components/units/units-provider"

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; land: LandPolygon[]; lakes: LandPolygon[] }

function pageFromChoice(
  preset: PagePresetId,
  custom: PageSize | null
): PageSize | null {
  if (preset === "custom") return custom
  const size = PAGE_PRESETS[preset]
  return { widthMm: size.widthMm, heightMm: size.heightMm }
}

function pageKey(solidId: SolidId, page: PageSize) {
  return `${solidId}:${page.widthMm}:${page.heightMm}`
}

function Field({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div>
        <p className="text-sm font-medium text-sidebar-foreground">{title}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </div>
  )
}

export function PaperGlobeActivity() {
  const { units } = useUnits()
  const [solidId, setSolidId] = useState<SolidId>("icosahedron")
  const [preset, setPreset] = useState<PagePresetId>(() =>
    defaultPagePreset(units)
  )
  const [customWidth, setCustomWidth] = useState("")
  const [customHeight, setCustomHeight] = useState("")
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
      <Field
        title="Shape"
        description="Icosahedron has 20 triangles. Dodecahedron has 12 pentagons and keeps each polar circle on one face."
      >
        <SegmentedToggle
          label="Shape"
          value={solidId}
          onChange={setSolidId}
          options={[
            { value: "icosahedron", label: "Icosahedron" },
            { value: "dodecahedron", label: "Dodecahedron" },
          ]}
        />
      </Field>
      <Field
        title="Page size"
        description="Match the paper in the printer. Custom width and height use the current units."
      >
        <SegmentedToggle
          label="Page size"
          value={preset}
          onChange={setPreset}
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
                onChange={(event) => setCustomWidth(event.target.value)}
              />
            </label>
            <label className="text-sm">
              Height ({units === "imperial" ? "in" : "mm"})
              <Input
                className="mt-1"
                inputMode="decimal"
                value={customHeight}
                onChange={(event) => setCustomHeight(event.target.value)}
              />
            </label>
            {customError ? (
              <p className="col-span-2 text-sm text-destructive" role="alert">
                {customError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Field>
      <Field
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
      </Field>
      <Field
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
      </Field>
      <Field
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
      </Field>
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
      {canPrint && drawing && typeof document !== "undefined"
        ? createPortal(
            <div className="paper-globe-print">
              <style>{`@page { size: ${drawing.fitted.page.widthMm}mm ${drawing.fitted.page.heightMm}mm; margin: 0; }`}</style>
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
            </div>,
            document.body
          )
        : null}
    </>
  )
}
