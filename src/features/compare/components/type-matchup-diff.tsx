import { motion } from "motion/react"

import { TypeBadge } from "@/components/shared/type-badge"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { getDefensiveMultipliers, TYPES } from "@/lib/type-chart"
import type { Pokemon } from "@/schemas/pokemon"

interface TypeMatchupDiffProps {
  pokemon1: Pokemon
  pokemon2: Pokemon
}

interface MatchupGroup {
  label: string
  types: string[]
  className: string
}

function getTypeNames(pokemon: Pokemon): string[] {
  return pokemon.types.map((t) => t.type.name)
}

function buildMatchupGroups(multipliers: Record<string, number>): MatchupGroup[] {
  const weaknesses = TYPES.filter((t) => (multipliers[t] ?? 1) >= 2)
  const resistances = TYPES.filter((t) => {
    const m = multipliers[t] ?? 1
    return m > 0 && m < 1
  })
  const immunities = TYPES.filter((t) => (multipliers[t] ?? 1) === 0)

  return [
    {
      label: "Weak to",
      types: weaknesses,
      className: "text-red-500",
    },
    {
      label: "Resists",
      types: resistances,
      className: "text-green-500",
    },
    {
      label: "Immune to",
      types: immunities,
      className: "text-blue-500",
    },
  ]
}

function MatchupColumn({ pokemon }: { pokemon: Pokemon }) {
  const typeNames = getTypeNames(pokemon)
  const multipliers = getDefensiveMultipliers(typeNames)
  const groups = buildMatchupGroups(multipliers)

  return (
    <div className="space-y-4">
      <h4 className="text-center font-semibold capitalize">
        {formatPokemonName(pokemon.name)}
      </h4>
      {groups.map((group) => (
        <div key={group.label}>
          <p className={cn("mb-1.5 text-sm font-medium", group.className)}>
            {group.label}
            {group.types.length === 0 && (
              <span className="ml-1 text-muted-foreground">None</span>
            )}
          </p>
          {group.types.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {group.types.map((type) => {
                const multiplier = multipliers[type] ?? 1
                return (
                  <div key={type} className="flex items-center gap-1">
                    <TypeBadge type={type} size="sm" />
                    {multiplier !== 1 && multiplier !== 0 && (
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {multiplier}x
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function TypeMatchupDiff({ pokemon1, pokemon2 }: TypeMatchupDiffProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="space-y-3"
    >
      <h3 className="text-center text-lg font-semibold">Type Matchups</h3>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
        <MatchupColumn pokemon={pokemon1} />
        <MatchupColumn pokemon={pokemon2} />
      </div>
    </motion.div>
  )
}
