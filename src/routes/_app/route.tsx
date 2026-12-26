import { createFileRoute, Outlet } from "@tanstack/react-router"

export const Route = createFileRoute("/_app")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <Outlet />
    </div>
  )
}
