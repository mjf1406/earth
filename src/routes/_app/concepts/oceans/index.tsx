import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ConceptPlaceholder } from "@/components/lesson/concept-placeholder"
import { useCountries } from "@/hooks/use-countries"

export const Route = createFileRoute("/_app/concepts/oceans/")({
  component: OceansConceptPage,
})

function OceansConceptPage() {
  const { countries, error } = useCountries()

  return (
    <ConceptPlaceholder
      title="The Oceans"
      lessonTo="/lessons/oceans"
      visual={
        error ? (
          <p className="p-6 text-white">{error}</p>
        ) : !countries ? (
          <p className="p-6 text-white">Loading Earth...</p>
        ) : (
          <GlobeCanvas mode="oceans" countries={countries} />
        )
      }
    />
  )
}
