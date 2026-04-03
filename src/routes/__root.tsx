import { QueryClient } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import {
  createRootRouteWithContext,
  Outlet,
} from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/router-devtools"
import { ErrorBoundary } from "react-error-boundary"
import { Toaster } from "sonner"

import { AppShell } from "@/components/layout/app-shell"
import { ErrorFallback } from "@/components/shared/error-fallback"

interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
})

function RootComponent() {
  return (
    <AppShell>
      <ErrorBoundary FallbackComponent={ErrorFallback as React.ComponentType<{ error: unknown; resetErrorBoundary: () => void }>}>
        <Outlet />
      </ErrorBoundary>
      <Toaster richColors position="bottom-right" />
      {import.meta.env.DEV && (
        <>
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />
        </>
      )}
    </AppShell>
  )
}
