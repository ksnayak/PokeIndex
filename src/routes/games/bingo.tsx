import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { BingoGame } from "@/features/games/components/bingo/bingo-game"

export const Route = createFileRoute("/games/bingo")({
  component: BingoPage,
  errorComponent: RouteErrorFallback,
})

function BingoPage() {
  return <BingoGame />
}
