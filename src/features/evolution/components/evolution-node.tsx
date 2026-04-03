import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"

import { formatPokemonName } from "@/lib/formatters"

interface EvolutionNodeProps {
  id: number
  name: string
}

const ARTWORK_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork"

export function EvolutionNodeCard({ id, name }: EvolutionNodeProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -2 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Link
        to="/pokemon/$id"
        params={{ id: String(id) }}
        className="flex flex-col items-center gap-1 rounded-xl p-2 transition-colors hover:bg-muted"
      >
        <img
          src={`${ARTWORK_BASE_URL}/${id}.png`}
          alt={name}
          className="size-20 object-contain md:size-24"
          loading="lazy"
        />
        <span className="text-sm font-medium capitalize">
          {formatPokemonName(name)}
        </span>
      </Link>
    </motion.div>
  )
}
