import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import "./index.css"

import { routeTree } from "./routeTree.gen"
import { ThemeProvider } from "./components/theme/theme-provider"
import { UnitsProvider } from "./components/units/units-provider"
import LoadingScreen from "./components/navigation/loading-screen"

const router = createRouter({
  routeTree,
  defaultPendingComponent: LoadingScreen,
  defaultPendingMs: 50,
  defaultPendingMinMs: 200,
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById("root")!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <ThemeProvider>
        <UnitsProvider>
          <RouterProvider router={router} />
        </UnitsProvider>
      </ThemeProvider>
    </StrictMode>
  )
}
