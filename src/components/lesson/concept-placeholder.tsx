import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

type LessonPath =
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/oceans"
  | "/lessons/continents"

export function ConceptPlaceholder({
  title,
  lessonTo,
  visual,
}: {
  title: string
  lessonTo?: LessonPath
  visual: ReactNode
}) {
  return (
    <ConceptExplorerLayout
      title={title}
      visual={visual}
      sidebar={
        <>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-heading text-xl text-sidebar-foreground/40 lg:text-2xl">
              {title}
            </h2>
            <Badge variant="secondary" className="mt-1 shrink-0">
              Soon
            </Badge>
          </div>
          <p className="text-base leading-relaxed text-sidebar-foreground/40 lg:text-lg">
            This explorer is coming soon. You can still spin the globe.
          </p>
          {lessonTo ? (
            <Button asChild className="cursor-pointer self-start">
              <Link to={lessonTo} search={LESSON_DEFAULT_LINK_SEARCH}>
                Open the lesson
              </Link>
            </Button>
          ) : null}
        </>
      }
    />
  )
}
