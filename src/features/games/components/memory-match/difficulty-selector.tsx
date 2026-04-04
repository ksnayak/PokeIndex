import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { fadeInUp } from "@/lib/motion-variants"

type Difficulty = "easy" | "normal" | "hard"

interface DifficultyOption {
  value: Difficulty
  label: string
  pairs: number
  grid: string
}

const DIFFICULTIES: readonly DifficultyOption[] = [
  { value: "easy", label: "Easy", pairs: 6, grid: "4 x 3" },
  { value: "normal", label: "Normal", pairs: 8, grid: "4 x 4" },
  { value: "hard", label: "Hard", pairs: 10, grid: "5 x 4" },
] as const

interface DifficultySelectorProps {
  onSelect: (difficulty: Difficulty) => void
}

export function DifficultySelector({ onSelect }: DifficultySelectorProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="flex flex-col items-center gap-8 py-12"
    >
      <div className="text-center">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.1 }}
          className="mb-4 block text-5xl"
        >
          🃏
        </motion.span>
        <h2 className="text-2xl font-bold">Pokemon Memory Match</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Find all matching Pokemon pairs!
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {DIFFICULTIES.map((diff, i) => (
          <motion.div
            key={diff.value}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outline"
                className="flex h-auto w-40 flex-col gap-1 py-4"
                onClick={() => onSelect(diff.value)}
              >
                <span className="text-base font-bold">{diff.label}</span>
                <span className="text-xs text-muted-foreground">
                  {diff.pairs} pairs ({diff.grid})
                </span>
              </Button>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
