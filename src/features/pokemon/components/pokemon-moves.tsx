import { useState } from "react"

import { AnimatePresence, motion } from "motion/react"
import { Link } from "@tanstack/react-router"

import type { PokemonMove } from "@/schemas/pokemon"
import { formatPokemonName } from "@/lib/formatters"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"
import { Button } from "@/components/ui/button"

interface PokemonMovesProps {
  moves: readonly PokemonMove[]
}

const INITIAL_DISPLAY_COUNT = 20

export function PokemonMoves({ moves }: PokemonMovesProps) {
  const [showAll, setShowAll] = useState(false)

  const sortedMoves = [...moves].sort((a, b) =>
    a.move.name.localeCompare(b.move.name)
  )

  const initialMoves = sortedMoves.slice(0, INITIAL_DISPLAY_COUNT)
  const remainingMoves = sortedMoves.slice(INITIAL_DISPLAY_COUNT)

  return (
    <div className="flex flex-col gap-3">
      <motion.div
        className="flex max-h-96 flex-wrap gap-2 overflow-y-auto"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {initialMoves.map((entry, index) => (
          <motion.div
            key={entry.move.name}
            variants={staggerItem}
            transition={{ delay: Math.min(index * 0.02, 0.4) }}
          >
            <Link
              to="/moves/$name"
              params={{ name: entry.move.name }}
              className="inline-block rounded-lg bg-muted px-3 py-1.5 text-sm transition-colors hover:bg-muted/70"
            >
              {formatPokemonName(entry.move.name)}
            </Link>
          </motion.div>
        ))}
        <AnimatePresence>
          {showAll &&
            remainingMoves.map((entry, index) => (
              <motion.div
                key={entry.move.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ delay: Math.min(index * 0.02, 0.4) }}
              >
                <Link
                  to="/moves/$name"
                  params={{ name: entry.move.name }}
                  className="inline-block rounded-lg bg-muted px-3 py-1.5 text-sm transition-colors hover:bg-muted/70"
                >
                  {formatPokemonName(entry.move.name)}
                </Link>
              </motion.div>
            ))}
        </AnimatePresence>
      </motion.div>
      {!showAll && moves.length > INITIAL_DISPLAY_COUNT && (
        <Button
          variant="outline"
          onClick={() => setShowAll(true)}
          className="self-start"
        >
          Show all {moves.length} moves
        </Button>
      )}
    </div>
  )
}
