import { Link } from "@tanstack/react-router"
import { ChevronLeftIcon, ChevronRightIcon, ExternalLink } from "lucide-react"
import { useState } from "react"

import { MapMorphCanvas } from "@/components/earth/map-morph-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { Button } from "@/components/ui/button"
import {
  PROJECTION_TIMELINE,
  projectionFact,
} from "@/lib/earth/projection-facts"
import {
  CLASSROOM_PROJECTIONS,
  projectionCaption,
  type ProjectionId,
} from "@/lib/earth/projections"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import { cn } from "@/lib/utils"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const PROJECTIONS_SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.projections"

const START_ID: ProjectionId = "gnomonic"

function timelineIndex(id: ProjectionId) {
  return PROJECTION_TIMELINE.findIndex((projection) => projection.id === id)
}

export function ProjectionsExplorer() {
  const [selected, setSelected] = useState<ProjectionId>(START_ID)
  const [playKey, setPlayKey] = useState(1)
  const projection =
    CLASSROOM_PROJECTIONS.find((item) => item.id === selected) ??
    CLASSROOM_PROJECTIONS[0]!
  const fact = projectionFact(selected)
  const index = timelineIndex(selected)

  const selectProjection = (id: ProjectionId) => {
    setSelected(id)
    setPlayKey((key) => key + 1)
  }

  const step = (delta: number) => {
    const next =
      PROJECTION_TIMELINE[
        (index + delta + PROJECTION_TIMELINE.length) %
          PROJECTION_TIMELINE.length
      ]
    if (next) selectProjection(next.id)
  }

  return (
    <ConceptExplorerLayout
      title="Map Projections"
      sidebarStorageKey={PROJECTIONS_SIDEBAR_STORAGE_KEY}
      visual={
        <div className="relative h-full w-full">
          <MapMorphCanvas kind={selected} playKey={playKey} />
          <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-2 px-3">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="border-white/20 bg-black/55 text-white hover:bg-white/10 hover:text-white"
              aria-label="Previous map"
              onClick={() => step(-1)}
            >
              <ChevronLeftIcon />
            </Button>
            <p className="min-w-40 rounded-lg bg-black/55 px-3 py-2 text-center text-sm text-white">
              {projectionCaption(projection)}
            </p>
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="border-white/20 bg-black/55 text-white hover:bg-white/10 hover:text-white"
              aria-label="Next map"
              onClick={() => step(1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            Map Projections
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              A <ConceptKeyword word="map projection" /> is a flat map of the
              round Earth. Paper is flat, so every flat map has to stretch or
              squash something.
            </p>
            <p className={BODY_TEXT}>
              Pick a map to watch the globe turn into it. Each map was made by
              someone, at a certain time, for a reason.
            </p>
          </div>
          <ol className="flex flex-col gap-2">
            {PROJECTION_TIMELINE.map((item) => {
              const active = item.id === selected
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left",
                      active
                        ? "border-sidebar-foreground bg-sidebar-accent"
                        : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
                    )}
                    aria-pressed={active}
                    onClick={() => selectProjection(item.id)}
                  >
                    <span className="font-medium text-sidebar-foreground">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-sm text-sidebar-foreground/80">
                      {item.year}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              <span className="font-semibold">{projection.name}. </span>
              {projection.year}
            </p>
            <p className={BODY_TEXT}>
              <span className="font-semibold">Who. </span>
              {fact.who}
            </p>
            <p className={BODY_TEXT}>
              <span className="font-semibold">When. </span>
              {fact.when}
            </p>
            <p className={BODY_TEXT}>
              <span className="font-semibold">Why. </span>
              {fact.why}
            </p>
            <p className={BODY_TEXT}>
              <span className="font-semibold">What stays true. </span>
              {fact.keeps}
            </p>
            <p className={BODY_TEXT}>
              <span className="font-semibold">What changes. </span>
              {fact.changes}
            </p>
            {projection.note ? (
              <p className={BODY_TEXT}>
                <a
                  href={projection.note.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline underline-offset-2"
                >
                  {projection.note.text}
                  <ExternalLink aria-hidden className="size-3 shrink-0" />
                  <span className="sr-only">(opens in new tab)</span>
                </a>
              </p>
            ) : null}
            <p className={BODY_TEXT}>
              <a
                href={fact.source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-2"
              >
                {fact.source.label}
                <ExternalLink aria-hidden className="size-3 shrink-0" />
                <span className="sr-only">(opens in new tab)</span>
              </a>
            </p>
          </div>
          <Button asChild className="cursor-pointer self-start">
            <Link to="/lessons/maps" search={LESSON_DEFAULT_LINK_SEARCH}>
              Open the lesson
            </Link>
          </Button>
        </>
      }
    />
  )
}
