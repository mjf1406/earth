import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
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
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            {title}
          </h2>
          <p className="text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg">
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
