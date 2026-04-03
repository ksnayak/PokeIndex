import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"
import { MapPin } from "@phosphor-icons/react"

import { encounterQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

interface PokemonEncountersProps {
  pokemonId: number | string
}

const MAX_LOCATIONS = 10

export function PokemonEncounters({ pokemonId }: PokemonEncountersProps) {
  const { data: encounters, isLoading } = useQuery(
    encounterQueryOptions(pokemonId)
  )

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-8 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    )
  }

  if (!encounters || encounters.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No encounter location data available for this Pokemon.
      </p>
    )
  }

  const visibleLocations = encounters.slice(0, MAX_LOCATIONS)
  const remainingCount = encounters.length - MAX_LOCATIONS

  return (
    <motion.div
      className="flex flex-col gap-2"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {visibleLocations.map((encounter) => (
        <motion.div
          key={encounter.location_area.name}
          className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm"
          variants={staggerItem}
        >
          <MapPin className="size-4 shrink-0 text-muted-foreground" />
          <span className="capitalize">
            {formatPokemonName(encounter.location_area.name)}
          </span>
        </motion.div>
      ))}
      {remainingCount > 0 && (
        <motion.p
          className="text-sm text-muted-foreground"
          variants={staggerItem}
        >
          and {remainingCount} more location{remainingCount !== 1 ? "s" : ""}
        </motion.p>
      )}
    </motion.div>
  )
}
