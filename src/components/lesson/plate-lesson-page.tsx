import { LessonPage } from "@/components/lesson/lesson-page"
import { PlateLessonVisual } from "@/components/lesson/plate-lesson-visual"
import type { LessonFinishLinks } from "@/lib/earth/lessons/sequence"
import type { PlateScreen } from "@/lib/earth/lessons/plate-screen"
import type { LessonStep } from "@/lib/earth/lessons/types"
import type { LessonRouteSearch } from "@/lib/earth/lessons/url-search"

export function PlateLessonPage({
  title,
  steps,
  screens,
  finish,
  search,
  navigateSearch,
}: {
  title: string
  steps: LessonStep[]
  screens: Record<number, PlateScreen>
  finish: LessonFinishLinks
  search: LessonRouteSearch
  navigateSearch: (search: LessonRouteSearch) => void
}) {
  return (
    <LessonPage
      title={title}
      steps={steps}
      finish={finish}
      search={search}
      navigateSearch={navigateSearch}
      visual={({ step, progress }) => (
        <PlateLessonVisual
          screen={screens[step.id] ?? screens[1]!}
          step={step}
          progress={progress}
        />
      )}
    />
  )
}
