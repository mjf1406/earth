import { redirect, type ErrorComponentProps } from "@tanstack/react-router"

import { parseLessonRouteSearch } from "./url-search"

type LessonPath =
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/oceans"
  | "/lessons/continents"

export function redirectInvalidLessonStep(to: LessonPath, stepCount: number) {
  return ({ location }: { location: { searchStr: string } }) => {
    const params = new URLSearchParams(location.searchStr)
    if (!params.has("step")) return
    const parsed = parseLessonRouteSearch(
      { step: params.get("step") },
      stepCount
    )
    if (parsed.step != null) return
    throw redirect({ to, search: {} })
  }
}

export function LessonRouteError({
  title,
  error,
}: ErrorComponentProps & { title: string }) {
  const message =
    error instanceof Error ? error.message : "Something went wrong."
  return (
    <div className="p-6">
      <h1 className="font-heading text-2xl">{title}</h1>
      <p className="mt-4 text-sm text-destructive" role="alert">
        {message}
      </p>
    </div>
  )
}
