import { useEffect, useMemo, useState } from "react"

import {
  PangaeaEvidenceSheet,
  PangaeaKeySheet,
  PangaeaPiecesSheet,
} from "@/components/teachers/pangaea-sheet"
import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import { fetchCountries, type CountryFeature } from "@/lib/earth/countries"
import { FOSSIL_CLUES } from "@/lib/earth/pangaea/fossils"
import type { AnswerKeyMode } from "@/lib/earth/pangaea/key-layout"
import {
  packPangaeaPages,
  pangaeaPieceScale,
  pangaeaPieces,
  projectOnPangaeaPiece,
} from "@/lib/earth/pangaea/pieces"

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; countries: CountryFeature[] }

export function PangaeaActivity() {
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
  const [answerKey, setAnswerKey] = useState<AnswerKeyMode>("published")
  const [showFossils, setShowFossils] = useState(true)
  const [showNames, setShowNames] = useState(true)
  const [load, setLoad] = useState<LoadState>({ status: "loading" })
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoad({ status: "loading" })
    fetchCountries()
      .then((countries) => {
        if (!cancelled) setLoad({ status: "ready", countries })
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
    return pangaeaPieces(load.countries)
  }, [load])

  const packedPages = useMemo(() => {
    if (!page || pieces.length === 0) return null
    return packPangaeaPages(pieces, page, pangaeaPieceScale(pieces, page))
  }, [page, pieces])

  const fossilMarks = useMemo(() => {
    if (!page || pieces.length === 0) return []
    const scale = pangaeaPieceScale(pieces, page)
    return FOSSIL_CLUES.flatMap((clue) => {
      const piece = pieces.find((item) => item.id === clue.pieceId)
      if (!piece) return []
      const point = projectOnPangaeaPiece(piece, clue.lon, clue.lat, scale)
      if (!point) return []
      return [{ pieceId: piece.id, id: clue.id, x: point.x, y: point.y }]
    })
  }, [page, pieces])

  const canPrint =
    load.status === "ready" &&
    page != null &&
    !customError &&
    packedPages != null &&
    packedPages.length > 0

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">Pangaea jigsaw</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Cut out the landmasses, fit them together from their shapes and fossil
          clues, and write down the evidence.
        </p>
      </div>
      <SidebarField
        title="Answer key"
        description="Published uses a plate model. Illustrative is a snug classroom fit. None skips the key."
      >
        <SegmentedToggle
          label="Answer key"
          value={answerKey}
          onChange={setAnswerKey}
          options={[
            { value: "published", label: "Published" },
            { value: "illustrative", label: "Illustrative" },
            { value: "none", label: "None" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Fossil clues"
        description="Print matching fossil symbols on the pieces and the answer key."
      >
        <SegmentedToggle
          label="Fossil clues"
          value={showFossils ? "on" : "off"}
          onChange={(value) => setShowFossils(value === "on")}
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
        />
      </SidebarField>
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
      <PageSizeField
        preset={preset}
        onPresetChange={setPreset}
        customWidth={customWidth}
        onCustomWidthChange={setCustomWidth}
        customHeight={customHeight}
        onCustomHeightChange={setCustomHeight}
        customError={customError}
        description="Match the paper in the printer. A3 gives larger pieces that are easier to cut."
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
        Choose the same paper size and print at 100%. Cut out the pieces and
        rebuild Pangaea.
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
    ) : page && packedPages ? (
      <div className="flex h-full flex-col items-center gap-4 overflow-auto p-4">
        {packedPages.map((pagePieces, index) => (
          <div
            key={`pieces-${index}`}
            className="w-full max-w-5xl bg-white shadow-lg"
          >
            <PangaeaPiecesSheet
              page={page}
              pieces={pagePieces}
              showNames={showNames}
              showFossils={showFossils}
              fossilMarks={fossilMarks}
              preview
            />
          </div>
        ))}
        <div className="w-full max-w-5xl bg-white shadow-lg">
          <PangaeaEvidenceSheet page={page} preview />
        </div>
        {answerKey !== "none" ? (
          <div className="w-full max-w-5xl bg-white shadow-lg">
            <PangaeaKeySheet
              page={page}
              pieces={pieces}
              mode={answerKey}
              showFossils={showFossils}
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
        title="Pangaea jigsaw"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.pangaea"
      />
      {canPrint && page && packedPages ? (
        <PrintPortal page={page}>
          {packedPages.map((pagePieces, index) => (
            <PangaeaPiecesSheet
              key={`print-pieces-${index}`}
              page={page}
              pieces={pagePieces}
              showNames={showNames}
              showFossils={showFossils}
              fossilMarks={fossilMarks}
            />
          ))}
          <PangaeaEvidenceSheet page={page} />
          {answerKey !== "none" ? (
            <PangaeaKeySheet
              page={page}
              pieces={pieces}
              mode={answerKey}
              showFossils={showFossils}
            />
          ) : null}
        </PrintPortal>
      ) : null}
    </>
  )
}
