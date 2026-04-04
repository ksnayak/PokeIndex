import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { TypeQuizGame } from "@/features/games/components/type-quiz/type-quiz-game"

export const Route = createFileRoute("/games/type-quiz")({
  component: TypeQuizPage,
  errorComponent: RouteErrorFallback,
})

function TypeQuizPage() {
  return <TypeQuizGame />
}
