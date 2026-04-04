import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { WhosThatGame } from "@/features/games/components/whos-that/whos-that-game"

export const Route = createFileRoute("/games/whos-that")({
  component: WhosThatPage,
  errorComponent: RouteErrorFallback,
})

function WhosThatPage() {
  return <WhosThatGame />
}
