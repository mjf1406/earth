import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ConceptPlaceholder } from "@/components/lesson/concept-placeholder"

export const Route = createFileRoute("/_app/concepts/hemispheres/")({
  component: HemispheresConceptPage,
})

function HemispheresConceptPage() {
  return (
    <ConceptPlaceholder
      title="The Hemispheres"
      lessonTo="/lessons/hemispheres"
      visual={<GlobeCanvas showEquator showPrimeMeridian />}
    />
  )
}
