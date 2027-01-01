/* oxlint-disable react-refresh/only-export-components -- provider exports the queue hook */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import {
  activeAnimationJobs,
  createAnimationExportJob,
  enqueueAnimationJob,
  jobForCatalogItem,
  nextQueuedJob,
  patchAnimationJob,
  queuedAnimationJobs,
  runningAnimationJob,
  type AnimationExportJob,
  type AnimationExportResult,
} from "@/lib/export/export-queue"
import { loadExportData } from "@/lib/export/load-data"
import { downloadAnimation } from "@/lib/export/run-export"
import type { SceneState } from "@/lib/export/scene-state"
import type {
  AnimationExportSettings,
  ExportCatalogItem,
} from "@/lib/export/types"

import { ExportStatusToast } from "./export-status-toast"

type ExportQueueContextValue = {
  jobs: AnimationExportJob[]
  enqueueAnimation: (input: {
    item: ExportCatalogItem
    state: SceneState
    settings: AnimationExportSettings
  }) => void
  jobForItem: (itemId: string) => AnimationExportJob | undefined
}

const ExportQueueContext = createContext<ExportQueueContextValue | null>(null)

export function useExportQueue(): ExportQueueContextValue {
  const value = useContext(ExportQueueContext)
  if (!value) {
    throw new Error("useExportQueue must be used within ExportQueueProvider")
  }
  return value
}

export function ExportQueueProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<AnimationExportJob[]>([])
  const [result, setResult] = useState<AnimationExportResult | null>(null)
  const [runTick, setRunTick] = useState(0)
  const jobsRef = useRef(jobs)
  const runLockRef = useRef(false)
  const batchRef = useRef<AnimationExportResult>({
    succeeded: [],
    failed: [],
  })

  jobsRef.current = jobs

  const replaceJobs = useCallback((next: AnimationExportJob[]) => {
    jobsRef.current = next
    setJobs(next)
  }, [])

  const updateJob = useCallback(
    (id: string, patch: Partial<AnimationExportJob>) => {
      replaceJobs(patchAnimationJob(jobsRef.current, id, patch))
    },
    [replaceJobs]
  )

  const enqueueAnimation = useCallback(
    (input: {
      item: ExportCatalogItem
      state: SceneState
      settings: AnimationExportSettings
    }) => {
      setResult(null)
      replaceJobs(
        enqueueAnimationJob(jobsRef.current, createAnimationExportJob(input))
      )
    },
    [replaceJobs]
  )

  useEffect(() => {
    if (activeAnimationJobs(jobs).length === 0) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [jobs])

  useEffect(() => {
    if (runLockRef.current) return
    const next = nextQueuedJob(jobs)
    if (!next) return

    runLockRef.current = true
    void (async () => {
      updateJob(next.id, {
        status: "preparing",
        progress: 0,
        error: null,
        phaseStartedAt: Date.now(),
      })
      try {
        const data = await loadExportData()
        const live = jobsRef.current.find((job) => job.id === next.id) ?? next
        updateJob(next.id, { status: "encoding", phaseStartedAt: Date.now() })
        await downloadAnimation(
          live.item,
          live.state,
          live.settings,
          data,
          (progress) => updateJob(next.id, { progress }),
          (detail) => {
            const current = jobsRef.current.find((job) => job.id === next.id)
            updateJob(next.id, {
              status: "encoding",
              progress: detail.ratio,
              completed: detail.completed,
              total: detail.total,
              ...(current?.status !== "encoding"
                ? { phaseStartedAt: Date.now() }
                : {}),
            })
          }
        )
        updateJob(next.id, { status: "saving", progress: 1 })
        batchRef.current = {
          succeeded: [...batchRef.current.succeeded, live.item.title],
          failed: batchRef.current.failed,
        }
      } catch (caught) {
        const message =
          caught instanceof Error ? caught.message : "Export failed."
        updateJob(next.id, { status: "error", error: message })
        batchRef.current = {
          succeeded: batchRef.current.succeeded,
          failed: [
            ...batchRef.current.failed,
            { title: next.item.title, error: message },
          ],
        }
      } finally {
        const remaining = jobsRef.current.filter((job) => job.id !== next.id)
        replaceJobs(remaining)
        if (activeAnimationJobs(remaining).length === 0) {
          setResult(batchRef.current)
          batchRef.current = { succeeded: [], failed: [] }
        }
        runLockRef.current = false
        setRunTick((tick) => tick + 1)
      }
    })()
  }, [jobs, replaceJobs, runTick, updateJob])

  const value = useMemo<ExportQueueContextValue>(
    () => ({
      jobs,
      enqueueAnimation,
      jobForItem: (itemId) => jobForCatalogItem(jobs, itemId),
    }),
    [enqueueAnimation, jobs]
  )

  const current = runningAnimationJob(jobs) ?? nextQueuedJob(jobs) ?? null
  const waiting = queuedAnimationJobs(jobs).filter(
    (job) => job.id !== current?.id
  )

  return (
    <ExportQueueContext.Provider value={value}>
      {children}
      <ExportStatusToast
        current={current}
        waiting={waiting}
        result={result}
        onDismiss={() => setResult(null)}
      />
    </ExportQueueContext.Provider>
  )
}
