import { createRootRoute, Outlet } from "@tanstack/react-router"

import { EarthyFavicon } from "@/components/earth/earthy-favicon"
import { AppHeader } from "@/components/navigation/app-header"

function RootLayout() {
  return (
    <>
      <EarthyFavicon />
      <AppHeader />
      <div className="flex h-svh flex-col pt-(--app-header-h)">
        <div className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </div>
      </div>
    </>
  )
}

export const Route = createRootRoute({ component: RootLayout })
