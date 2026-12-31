import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/_app/concepts/grid/")({
  beforeLoad: () => {
    throw redirect({ to: "/concepts/imaginary-lines" })
  },
})
