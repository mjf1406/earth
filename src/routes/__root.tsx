import { createRootRoute, Outlet } from "@tanstack/react-router"

import { EarthyFavicon } from "@/components/earth/earthy-favicon"
import { ExportQueueProvider } from "@/components/export/export-queue-provider"
import { AppHeader } from "@/components/navigation/app-header"
import { AppHeaderSlotsProvider } from "@/components/navigation/app-header-slots"
import { TooltipProvider } from "@/components/ui/tooltip"

function RootLayout() {
  return (
    <AppHeaderSlotsProvider>
      <TooltipProvider delayDuration={0}>
        <ExportQueueProvider>
          <EarthyFavicon />
          <AppHeader />
          <div className="flex h-svh flex-col pt-(--app-header-h)">
            <div className="flex min-h-0 flex-1 flex-col">
              <Outlet />
            </div>
          </div>
        </ExportQueueProvider>
      </TooltipProvider>
    </AppHeaderSlotsProvider>
  )
}

export const Route = createRootRoute({ component: RootLayout })
