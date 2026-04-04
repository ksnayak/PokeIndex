import { motion } from "motion/react"

import { Button } from "@/components/ui/button"

interface GameOverDialogProps {
  score: number
  bestStreak: number
  round: number
  onPlayAgain: () => void
  onBackToHub: () => void
}

export function GameOverDialog({
  score,
  bestStreak,
  round,
  onPlayAgain,
  onBackToHub,
}: GameOverDialogProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="mt-8 flex flex-col items-center gap-6 rounded-2xl border bg-card/80 p-8 backdrop-blur-sm"
    >
      <h2 className="text-2xl font-bold">Game Over!</h2>
      <div className="grid grid-cols-3 gap-6 text-center">
        <div>
          <p className="text-3xl font-bold text-primary">{score}</p>
          <p className="text-xs text-muted-foreground">Score</p>
        </div>
        <div>
          <p className="text-3xl font-bold text-orange-500">{bestStreak}</p>
          <p className="text-xs text-muted-foreground">Best Streak</p>
        </div>
        <div>
          <p className="text-3xl font-bold">{round - 1}</p>
          <p className="text-xs text-muted-foreground">Rounds</p>
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onBackToHub}>
          Back to Games
        </Button>
        <Button onClick={onPlayAgain}>Play Again</Button>
      </div>
    </motion.div>
  )
}
