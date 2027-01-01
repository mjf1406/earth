import { createFileRoute } from "@tanstack/react-router"

import { ImaginaryLinesActivity } from "@/components/teachers/imaginary-lines-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/imaginary-lines/"
)({
  component: ImaginaryLinesActivity,
})
