import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_app/teachers/activities/imaginary-lines/"
)({
  beforeLoad: () => {
    throw redirect({ to: "/teachers/worksheets/imaginary-lines" })
  },
})
