import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { HigherLowerGame } from "@/features/games/components/higher-lower/higher-lower-game"

export const Route = createFileRoute("/games/higher-lower")({
  component: HigherLowerPage,
  errorComponent: RouteErrorFallback,
})

function HigherLowerPage() {
  return <HigherLowerGame />
}
