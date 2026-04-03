import { motion } from "motion/react"

import { TypeBadge } from "@/components/shared/type-badge"
import { STAT_NAMES } from "@/lib/constants"
import { formatPokemonId, formatPokemonName, formatStatName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import type { Pokemon } from "@/schemas/pokemon"

interface CompareViewProps {
  pokemon1: Pokemon
  pokemon2: Pokemon
}

function getStatColor(value: number): string {
  if (value >= 100) return "bg-green-500"
  if (value >= 50) return "bg-yellow-500"
  return "bg-red-500"
}

function getTotalStats(pokemon: Pokemon): number {
  return pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)
}

function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const sprite =
    pokemon.sprites.other["official-artwork"].front_default ??
    pokemon.sprites.front_default

  return (
    <div className="flex flex-col items-center gap-3">
      {sprite && (
        <motion.img
          src={sprite}
          alt={pokemon.name}
          className="size-28 object-contain drop-shadow-lg sm:size-40"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      )}
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          {formatPokemonId(pokemon.id)}
        </p>
        <h2 className="text-xl font-bold capitalize">
          {formatPokemonName(pokemon.name)}
        </h2>
        <div className="mt-2 flex justify-center gap-1.5">
          {pokemon.types.map((t) => (
            <TypeBadge key={t.type.name} type={t.type.name} size="md" />
          ))}
        </div>
      </div>
    </div>
  )
}

function StatComparisonRow({
  statName,
  value1,
  value2,
}: {
  statName: string
  value1: number
  value2: number
}) {
  const max = 255
  const width1 = (value1 / max) * 100
  const width2 = (value2 / max) * 100
  const winner = value1 > value2 ? 1 : value2 > value1 ? 2 : 0

  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 items-center justify-end gap-2">
        <span
          className={cn(
            "w-8 text-right text-sm font-semibold",
            winner === 1 && "text-green-500"
          )}
        >
          {value1}
        </span>
        <div className="h-3 w-full max-w-[80px] overflow-hidden rounded-full bg-muted sm:max-w-[140px]">
          <motion.div
            className={cn("ml-auto h-full rounded-full", getStatColor(value1))}
            initial={{ width: 0 }}
            animate={{ width: `${width1}%` }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          />
        </div>
      </div>
      <span className="w-12 text-center text-xs font-medium text-muted-foreground sm:w-16">
        {formatStatName(statName)}
      </span>
      <div className="flex flex-1 items-center gap-2">
        <div className="h-3 w-full max-w-[80px] overflow-hidden rounded-full bg-muted sm:max-w-[140px]">
          <motion.div
            className={cn("h-full rounded-full", getStatColor(value2))}
            initial={{ width: 0 }}
            animate={{ width: `${width2}%` }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          />
        </div>
        <span
          className={cn(
            "w-8 text-left text-sm font-semibold",
            winner === 2 && "text-green-500"
          )}
        >
          {value2}
        </span>
      </div>
    </div>
  )
}

export function CompareView({ pokemon1, pokemon2 }: CompareViewProps) {
  const statKeys = Object.keys(STAT_NAMES)
  const total1 = getTotalStats(pokemon1)
  const total2 = getTotalStats(pokemon2)
  const totalWinner = total1 > total2 ? 1 : total2 > total1 ? 2 : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-2 gap-4 sm:gap-8">
        <PokemonCard pokemon={pokemon1} />
        <PokemonCard pokemon={pokemon2} />
      </div>

      <div className="space-y-3">
        <h3 className="text-center text-lg font-semibold">Base Stats</h3>
        {statKeys.map((statKey) => {
          const stat1 = pokemon1.stats.find((s) => s.stat.name === statKey)
          const stat2 = pokemon2.stats.find((s) => s.stat.name === statKey)
          return (
            <StatComparisonRow
              key={statKey}
              statName={statKey}
              value1={stat1?.base_stat ?? 0}
              value2={stat2?.base_stat ?? 0}
            />
          )
        })}
        <div className="flex items-center gap-2 border-t border-border pt-3">
          <div className="flex flex-1 justify-end">
            <span
              className={cn(
                "text-sm font-bold",
                totalWinner === 1 && "text-green-500"
              )}
            >
              {total1}
            </span>
          </div>
          <span className="w-12 text-center text-xs font-medium text-muted-foreground sm:w-16">
            Total
          </span>
          <div className="flex flex-1">
            <span
              className={cn(
                "text-sm font-bold",
                totalWinner === 2 && "text-green-500"
              )}
            >
              {total2}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
