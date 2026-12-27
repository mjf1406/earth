import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ConceptPlaceholder } from "@/components/lesson/concept-placeholder"
import { useCountries } from "@/hooks/use-countries"

export const Route = createFileRoute("/_app/concepts/continents/")({
  component: ContinentsConceptPage,
})

function ContinentsConceptPage() {
  const { countries, error } = useCountries()

  return (
    <ConceptPlaceholder
      title="The Continents"
      lessonTo="/lessons/continents"
      visual={
        error ? (
          <p className="p-6 text-white">{error}</p>
        ) : !countries ? (
          <p className="p-6 text-white">Loading Earth...</p>
        ) : (
          <GlobeCanvas mode="continents" countries={countries} />
        )
      }
    />
  )
}
