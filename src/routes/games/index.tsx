import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { motion } from "motion/react"

import { GameHub } from "@/features/games/components/game-hub"

export const Route = createFileRoute("/games/")({
  component: GamesPage,
  errorComponent: RouteErrorFallback,
})

function GamesPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-bold sm:text-3xl">Game Mode</h1>
        <p className="mt-1 text-muted-foreground">
          Test your Pok&eacute;mon knowledge
        </p>
      </motion.div>
      <div className="mt-8">
        <GameHub />
      </div>
    </div>
  )
}
