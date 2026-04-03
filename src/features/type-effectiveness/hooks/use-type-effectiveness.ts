import { useMemo } from "react"

import {
  getDefensiveMultipliers,
  getImmunities,
  getResistances,
  getWeaknesses,
} from "@/lib/type-chart"

interface TypeEffectivenessResult {
  weakTo: readonly string[]
  resistantTo: readonly string[]
  immuneTo: readonly string[]
  multipliers: Record<string, number>
}

export function useTypeEffectiveness(
  types: readonly string[],
): TypeEffectivenessResult {
  return useMemo(() => {
    const multipliers = getDefensiveMultipliers(types)
    const weakTo = getWeaknesses(types)
    const resistantTo = getResistances(types)
    const immuneTo = getImmunities(types)

    return { weakTo, resistantTo, immuneTo, multipliers }
  }, [types])
}
