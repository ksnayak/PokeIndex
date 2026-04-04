import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { MemoryMatchGame } from "@/features/games/components/memory-match/memory-match-game"

export const Route = createFileRoute("/games/memory-match")({
  component: MemoryMatchPage,
  errorComponent: RouteErrorFallback,
})

function MemoryMatchPage() {
  return <MemoryMatchGame />
}
