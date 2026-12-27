import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ConceptPlaceholder } from "@/components/lesson/concept-placeholder"

export const Route = createFileRoute("/_app/concepts/grid/")({
  component: GridConceptPage,
})

function GridConceptPage() {
  return (
    <ConceptPlaceholder
      title="Imaginary Lines"
      lessonTo="/lessons/grid"
      visual={<GlobeCanvas />}
    />
  )
}
