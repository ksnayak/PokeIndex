import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { PokemonWordleGame } from "@/features/games/components/pokemon-wordle/pokemon-wordle-game"

export const Route = createFileRoute("/games/pokemon-wordle")({
  component: PokemonWordlePage,
  errorComponent: RouteErrorFallback,
})

function PokemonWordlePage() {
  return <PokemonWordleGame />
}
