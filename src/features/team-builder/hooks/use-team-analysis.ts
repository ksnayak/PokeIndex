import { useMemo } from "react"

import { TYPES, getDefensiveMultipliers } from "@/lib/type-chart"

interface TypeCount {
  type: string
  count: number
}

interface TeamAnalysis {
  weaknesses: TypeCount[]
  resistances: TypeCount[]
  gaps: string[]
  coverage: string[]
}

interface PokemonTypeData {
  types: readonly string[]
}

export function useTeamAnalysis(members: readonly PokemonTypeData[]): TeamAnalysis {
  return useMemo(() => {
    if (members.length === 0) {
      return { weaknesses: [], resistances: [], gaps: [], coverage: [] }
    }

    const weakCounts: Record<string, number> = {}
    const resistCounts: Record<string, number> = {}
    const immuneCounts: Record<string, number> = {}

    for (const type of TYPES) {
      weakCounts[type] = 0
      resistCounts[type] = 0
      immuneCounts[type] = 0
    }

    for (const member of members) {
      const multipliers = getDefensiveMultipliers(member.types)

      for (const type of TYPES) {
        const m = multipliers[type]
        if (m >= 2) {
          weakCounts[type] += 1
        } else if (m === 0) {
          immuneCounts[type] += 1
        } else if (m <= 0.5) {
          resistCounts[type] += 1
        }
      }
    }

    const weaknesses: TypeCount[] = TYPES
      .filter((type) => weakCounts[type] >= 2)
      .map((type) => ({ type, count: weakCounts[type] }))
      .sort((a, b) => b.count - a.count)

    const resistances: TypeCount[] = TYPES
      .filter((type) => resistCounts[type] > 0 || immuneCounts[type] > 0)
      .map((type) => ({
        type,
        count: resistCounts[type] + immuneCounts[type],
      }))
      .sort((a, b) => b.count - a.count)

    const resistedOrImmuneTypes = new Set(
      TYPES.filter((type) => resistCounts[type] > 0 || immuneCounts[type] > 0),
    )

    const gaps: string[] = TYPES.filter(
      (type) => !resistedOrImmuneTypes.has(type) && weakCounts[type] >= 2,
    )

    const coverageSet = new Set<string>()
    for (const member of members) {
      for (const type of member.types) {
        coverageSet.add(type)
      }
    }
    const coverage = TYPES.filter((type) => coverageSet.has(type))

    return { weaknesses, resistances, gaps, coverage }
  }, [members])
}
