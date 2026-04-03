import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"

import { typeWithPokemonQueryOptions } from "@/api/query-options"

export function useTypePokemon(selectedTypes: string[]): Set<string> | null {
  const queries = useQueries({
    queries: selectedTypes.map((type) => typeWithPokemonQueryOptions(type)),
  })

  return useMemo(() => {
    if (selectedTypes.length === 0) return null

    const allLoaded = queries.every((q) => q.isSuccess)
    if (!allLoaded) return null

    const names = new Set<string>()
    for (const query of queries) {
      if (query.data) {
        for (const entry of query.data.pokemon) {
          names.add(entry.pokemon.name)
        }
      }
    }

    return names
  }, [selectedTypes, queries])
}
