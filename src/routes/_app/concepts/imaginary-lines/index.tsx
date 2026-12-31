import { createFileRoute } from "@tanstack/react-router"

import { ImaginaryLinesExplorer } from "@/components/lesson/imaginary-lines-explorer"

export const Route = createFileRoute("/_app/concepts/imaginary-lines/")({
  component: ImaginaryLinesExplorer,
})
