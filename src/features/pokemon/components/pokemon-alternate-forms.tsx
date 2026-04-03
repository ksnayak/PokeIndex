import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"

import type { Variety } from "@/schemas/species"
import { extractIdFromUrl } from "@/lib/formatters"
import { formatPokemonName } from "@/lib/formatters"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

interface PokemonAlternateFormsProps {
  varieties: readonly Variety[]
}

const ARTWORK_BASE_URL =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork"

export function PokemonAlternateForms({
  varieties,
}: PokemonAlternateFormsProps) {
  const alternateForms = varieties.filter((v) => !v.is_default)

  if (alternateForms.length === 0) return null

  return (
    <div className="mt-8">
      <h2 className="mb-4 text-lg font-semibold">Alternate Forms</h2>
      <motion.div
        className="flex flex-wrap gap-2 rounded-xl border bg-card p-3 sm:gap-4 sm:p-4"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {alternateForms.map((variety) => {
          const formId = extractIdFromUrl(variety.pokemon.url)
          return (
            <motion.div
              key={variety.pokemon.name}
              variants={staggerItem}
              whileHover={{ scale: 1.05, y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Link
                to="/pokemon/$id"
                params={{ id: String(formId) }}
                className="flex flex-col items-center gap-1 rounded-xl p-2 transition-colors hover:bg-muted"
              >
                <img
                  src={`${ARTWORK_BASE_URL}/${formId}.png`}
                  alt={variety.pokemon.name}
                  className="size-20 object-contain md:size-24"
                  loading="lazy"
                />
                <span className="text-center text-sm font-medium capitalize">
                  {formatPokemonName(variety.pokemon.name)}
                </span>
              </Link>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}
