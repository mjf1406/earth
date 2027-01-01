import { useState, type ReactNode } from "react"

import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import {
  useEarthMapData,
  type EarthMapLoad,
} from "@/components/teachers/use-earth-map-data"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import type { PageSize } from "@/lib/teachers/page-size"

export type WorksheetReadyLoad = Extract<EarthMapLoad, { status: "ready" }>

export function useWorksheetActivityState() {
  const pageSize = usePageSize()
  const [answerKey, setAnswerKey] = useState(false)
  const [reload, setReload] = useState(0)
  const load = useEarthMapData(reload)
  return {
    ...pageSize,
    answerKey,
    setAnswerKey,
    reload,
    setReload,
    load,
  }
}

export function WorksheetActivityShell({
  title,
  heading,
  description,
  sidebarStorageKey,
  pageSize,
  answerKey,
  onAnswerKeyChange,
  answerKeyDescription,
  extraControls,
  load,
  onRetry,
  page,
  customError,
  canPrint,
  preview,
  print,
  busyLabel,
}: {
  title: string
  heading: string
  description: string
  sidebarStorageKey: string
  pageSize: ReturnType<typeof usePageSize>
  answerKey: boolean
  onAnswerKeyChange: (value: boolean) => void
  answerKeyDescription: string
  extraControls?: ReactNode
  load: EarthMapLoad
  onRetry: () => void
  page: PageSize | null
  customError: string | null
  canPrint: boolean
  preview: ReactNode
  print: ReactNode
  busyLabel?: string
}) {
  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">{heading}</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <PageSizeField
        preset={pageSize.preset}
        onPresetChange={pageSize.setPreset}
        customWidth={pageSize.customWidth}
        onCustomWidthChange={pageSize.setCustomWidth}
        customHeight={pageSize.customHeight}
        onCustomHeightChange={pageSize.setCustomHeight}
        customError={pageSize.customError}
      />
      {extraControls}
      <SidebarField title="Answer key" description={answerKeyDescription}>
        <SegmentedToggle
          label="Answer key"
          value={answerKey ? "on" : "off"}
          onChange={(value) => onAnswerKeyChange(value === "on")}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
        />
      </SidebarField>
      <Button
        type="button"
        disabled={!canPrint}
        onClick={() => {
          if (canPrint) window.print()
        }}
      >
        Print
      </Button>
    </div>
  )

  const visual =
    load.status === "loading" ? (
      <p className="p-6 text-sm text-white">Loading the map…</p>
    ) : load.status === "error" ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not load Earth.</p>
        <Button type="button" onClick={onRetry}>
          Retry
        </Button>
      </div>
    ) : preview && page && !customError ? (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <div className="w-full max-w-5xl bg-white shadow-lg">
          {busyLabel ? (
            <p className="px-4 pt-3 text-sm text-neutral-600">{busyLabel}</p>
          ) : null}
          {preview}
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">
        {busyLabel ?? "Choose a valid page size."}
      </p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title={title}
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey={sidebarStorageKey}
      />
      {canPrint && page ? <PrintPortal page={page}>{print}</PrintPortal> : null}
    </>
  )
}
