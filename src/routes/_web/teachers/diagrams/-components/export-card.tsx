import { Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { licenseLabel } from "@/lib/export/license"
import { sceneStateFromItem } from "@/lib/export/scene-state"
import {
  EXPORT_TOPIC_LABEL,
  type ExportCatalogItem,
  type ExportData,
} from "@/lib/export/types"

import { ExportDownloadButton } from "./export-download-button"
import { PreviewCanvas } from "./preview-canvas"

export function ExportCard({
  item,
  data,
  busy,
  queued = false,
  progress,
  actionsDisabled,
  onDownload,
  onCopy,
}: {
  item: ExportCatalogItem
  data: ExportData
  busy: boolean
  queued?: boolean
  progress: number
  actionsDisabled: boolean
  onDownload: () => void
  onCopy?: () => void
}) {
  const state = sceneStateFromItem(item)
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm">
      <div className="relative aspect-video overflow-hidden bg-[#07141f]">
        <PreviewCanvas
          item={item}
          state={state}
          data={data}
          theme="dark"
          background
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h2 className="font-heading text-base font-semibold">{item.title}</h2>
          <p className="text-xs text-muted-foreground">
            {item.kind === "animation" ? "Animation" : "Still image"}
            {" · "}
            {EXPORT_TOPIC_LABEL[item.topic]}
            {" · "}
            {licenseLabel(item.license)}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap gap-2">
          <ExportDownloadButton
            busy={busy}
            queued={queued}
            progress={progress}
            disabled={actionsDisabled}
            busyLabel={item.kind === "animation" ? undefined : "Preparing…"}
            onClick={onDownload}
          />
          {onCopy ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={actionsDisabled}
              onClick={onCopy}
            >
              Copy image
            </Button>
          ) : null}
          {item.customizable ? (
            <Button type="button" size="sm" variant="outline" asChild>
              <Link
                to="/teachers/diagrams/$itemId"
                params={{ itemId: item.id }}
              >
                Customize
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
