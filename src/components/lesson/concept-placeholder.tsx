import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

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
    <div className="relative flex min-h-0 flex-1 flex-col bg-[#07141f]">
      <h1 className="sr-only">{title}</h1>
      <div className="relative min-h-0 flex-1">{visual}</div>
      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 md:inset-x-6 md:bottom-3">
        <div className="pointer-events-auto mx-auto flex w-full max-w-3xl flex-col gap-2 rounded-2xl border border-white/15 bg-[#0f172a]/92 px-3 py-2.5 text-white shadow-xl backdrop-blur-md md:gap-3 md:px-4 md:py-3 lg:max-w-4xl">
          <h2 className="font-heading text-xl text-white lg:text-2xl">
            {title}
          </h2>
          <p className="text-base leading-relaxed text-white/85 lg:text-lg">
            This explorer is coming soon. You can still spin the globe.
          </p>
          {lessonTo ? (
            <Button asChild className="cursor-pointer self-start">
              <Link to={lessonTo} search={LESSON_DEFAULT_LINK_SEARCH}>
                Open the lesson
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
