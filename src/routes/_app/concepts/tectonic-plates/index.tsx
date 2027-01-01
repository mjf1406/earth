import { createFileRoute } from "@tanstack/react-router"

import { PlatesExplorer } from "@/components/lesson/plates-explorer"
import { parsePlatesSandboxSearch } from "@/lib/earth/lessons/plates-sandbox-search"

export const Route = createFileRoute("/_app/concepts/tectonic-plates/")({
  validateSearch: parsePlatesSandboxSearch,
  component: TectonicPlatesConceptPage,
})

function TectonicPlatesConceptPage() {
  const { view } = Route.useSearch()
  return <PlatesExplorer key={view ?? "plates"} view={view ?? "plates"} />
}
