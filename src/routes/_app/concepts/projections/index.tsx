import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ConceptPlaceholder } from "@/components/lesson/concept-placeholder"

export const Route = createFileRoute("/_app/concepts/projections/")({
  component: ProjectionsConceptPage,
})

function ProjectionsConceptPage() {
  return <ConceptPlaceholder title="Map Projections" visual={<GlobeCanvas />} />
}
