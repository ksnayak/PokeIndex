import { motion } from "motion/react"
import { Link } from "@tanstack/react-router"

import type { PokemonAbility } from "@/schemas/pokemon"
import { formatPokemonName } from "@/lib/formatters"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

interface PokemonAbilitiesProps {
  abilities: readonly PokemonAbility[]
}

export function PokemonAbilities({ abilities }: PokemonAbilitiesProps) {
  return (
    <motion.div
      className="grid gap-3 sm:grid-cols-2"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {abilities.map((entry) => (
        <motion.div
          key={entry.ability.name}
          className="rounded-xl border bg-card p-4 transition-colors hover:bg-muted/30"
          variants={staggerItem}
          whileHover={{ y: -2 }}
        >
          <Link
            to="/abilities/$name"
            params={{ name: entry.ability.name }}
            className="block"
          >
            <div className="flex items-center gap-2">
              <span className="font-medium hover:text-primary transition-colors">
                {formatPokemonName(entry.ability.name)}
              </span>
              {entry.is_hidden && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  Hidden
                </span>
              )}
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  )
}
