import { motion, AnimatePresence } from "motion/react"

import { TeamSlot } from "@/features/team-builder/components/team-slot"
import { staggerContainer } from "@/lib/motion-variants"

interface TeamSlotsProps {
  members: number[]
  onRemove: (pokemonId: number) => void
  onAddClick: () => void
}

const MAX_SLOTS = 6

export function TeamSlots({ members, onRemove, onAddClick }: TeamSlotsProps) {
  const slots = Array.from({ length: MAX_SLOTS }, (_, i) => members[i] ?? null)

  return (
    <motion.div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence mode="popLayout">
        {slots.map((pokemonId, index) =>
          pokemonId !== null ? (
            <motion.div key={pokemonId} layout>
              <TeamSlot
                filled
                pokemonId={pokemonId}
                onRemove={() => onRemove(pokemonId)}
              />
            </motion.div>
          ) : (
            <motion.div key={`empty-${index}`} layout>
              <TeamSlot
                filled={false}
                onAddClick={onAddClick}
              />
            </motion.div>
          ),
        )}
      </AnimatePresence>
    </motion.div>
  )
}
