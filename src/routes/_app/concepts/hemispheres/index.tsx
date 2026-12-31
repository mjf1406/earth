import { createFileRoute } from "@tanstack/react-router"

import { HemispheresExplorer } from "@/components/lesson/hemispheres-explorer"

export const Route = createFileRoute("/_app/concepts/hemispheres/")({
  component: HemispheresExplorer,
})
