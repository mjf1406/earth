import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createFileRoute, Link, redirect } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { useExportQueue } from "@/components/export/export-queue-provider"
import { catalogItemById } from "@/lib/export/catalog"
import {
  defaultAnimationExportSettings,
  defaultStillExportSettings,
  tokensForTheme,
} from "@/lib/export/export-colors"
import { loadExportData } from "@/lib/export/load-data"
import { copyStill, downloadStill } from "@/lib/export/run-export"
import {
  parseDiagramEditorSearch,
  sceneStateFromItem,
  sceneStateFromSearch,
  serializeDiagramEditorSearch,
  type SceneState,
} from "@/lib/export/scene-state"
import type {
  AnimationExportSettings,
  StillExportSettings,
} from "@/lib/export/types"
import { EXPORT_STAGE_HEIGHT, EXPORT_STAGE_WIDTH } from "@/lib/export/types"

import { FooterSection } from "../../-home-components/footer"
import { EditorControls } from "./-components/editor-controls"
import { ExportDownloadButton } from "./-components/export-download-button"
import {
  AnimationExportSettingsFields,
  StillExportSettingsFields,
} from "./-components/export-settings-fields"
import { PreviewCanvas } from "./-components/preview-canvas"

export const Route = createFileRoute("/_web/teachers/diagrams/$itemId")({
  validateSearch: (search: Record<string, unknown>) =>
    parseDiagramEditorSearch(search),
  loader: async ({ params }) => {
    const item = catalogItemById(params.itemId)
    if (!item || !item.customizable) {
      throw redirect({ to: "/teachers/diagrams" })
    }
    const data = await loadExportData()
    return { item, data }
  },
  component: DiagramEditorPage,
})

function DiagramEditorPage() {
  const { item, data } = Route.useLoaderData()
  const { enqueueAnimation } = useExportQueue()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const fitRef = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState(1)
  const [state, setState] = useState<SceneState>(() =>
    sceneStateFromSearch(item, search)
  )
  const [stillSettings, setStillSettings] = useState<StillExportSettings>(() =>
    defaultStillExportSettings()
  )
  const [animationSettings, setAnimationSettings] =
    useState<AnimationExportSettings>(() => defaultAnimationExportSettings())
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [mediaMode, setMediaMode] = useState<"image" | "video">(
    item.kind === "animation" ? "video" : "image"
  )
  const exportingVideo = item.kind === "animation" && mediaMode === "video"
  const background = exportingVideo
    ? animationSettings.background
    : stillSettings.background
  const theme = exportingVideo ? animationSettings.theme : stillSettings.theme
  const themeFill = tokensForTheme(theme).backgroundColor

  useEffect(() => {
    setState(sceneStateFromSearch(item, search))
  }, [item, search])

  useLayoutEffect(() => {
    const el = fitRef.current
    if (!el) return
    const update = () => {
      setFit(Math.min(1, el.clientWidth / EXPORT_STAGE_WIDTH))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const applyState = (next: SceneState) => {
    setState(next)
    void navigate({
      search: serializeDiagramEditorSearch(item, next),
      replace: true,
    })
  }

  const run = async (work: () => Promise<void>) => {
    if (busy) return
    setBusy(true)
    setError(null)
    setProgress(0)
    try {
      await work()
      setProgress(1)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Export failed.")
    } finally {
      setBusy(false)
    }
  }

  const download = () => {
    if (exportingVideo) {
      enqueueAnimation({
        item,
        state,
        settings: animationSettings,
      })
      return
    }
    void run(async () => {
      await downloadStill(item, state, stillSettings, data)
    })
  }

  const copy = () => {
    void run(async () => {
      await copyStill(item, state, stillSettings, data)
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-stretch gap-8">
      <article className="w-full space-y-6 px-0 pt-2 pb-14">
        <header className="space-y-3">
          <p className="font-heading text-sm font-medium tracking-wide text-muted-foreground">
            <Link to="/teachers/diagrams" className="hover:text-foreground">
              Diagrams
            </Link>
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            {item.title}
          </h1>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">
            Adjust the figure, then download. Drag the globe to turn it. The
            preview is the exported frame.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-4">
            <div
              ref={fitRef}
              className="overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: background ? themeFill : "transparent",
              }}
            >
              <div
                style={{
                  width: EXPORT_STAGE_WIDTH * fit,
                  height: EXPORT_STAGE_HEIGHT * fit,
                }}
              >
                <div
                  className="relative origin-top-left"
                  style={{
                    width: EXPORT_STAGE_WIDTH,
                    height: EXPORT_STAGE_HEIGHT,
                    transform: `scale(${fit})`,
                  }}
                >
                  <PreviewCanvas
                    item={item}
                    state={state}
                    data={data}
                    theme={theme}
                    background={background}
                    interactive
                    onStateChange={applyState}
                  />
                </div>
              </div>
            </div>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <aside className="h-fit space-y-6 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm">
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold">Export</h2>
              {item.kind === "animation" ? (
                <fieldset className="space-y-2">
                  <p className="text-sm font-medium">Download as</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={mediaMode === "image" ? "default" : "outline"}
                      onClick={() => setMediaMode("image")}
                    >
                      Image
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={mediaMode === "video" ? "default" : "outline"}
                      onClick={() => setMediaMode("video")}
                    >
                      Video
                    </Button>
                  </div>
                </fieldset>
              ) : null}
              {exportingVideo ? (
                <AnimationExportSettingsFields
                  settings={animationSettings}
                  onChange={setAnimationSettings}
                />
              ) : (
                <StillExportSettingsFields
                  settings={stillSettings}
                  onChange={setStillSettings}
                />
              )}
              <div className="flex flex-wrap gap-2">
                <ExportDownloadButton
                  busy={exportingVideo ? false : busy}
                  progress={progress}
                  disabled={exportingVideo ? false : busy}
                  size="default"
                  idleLabel={exportingVideo ? "Queue video" : "Download"}
                  busyLabel="Preparing…"
                  onClick={download}
                />
                {!exportingVideo ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={copy}
                  >
                    Copy image
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => applyState(sceneStateFromItem(item))}
                >
                  Reset
                </Button>
              </div>
            </section>
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold">Customize</h2>
              <EditorControls item={item} state={state} onChange={applyState} />
            </section>
          </aside>
        </div>
      </article>
      <FooterSection />
    </div>
  )
}
