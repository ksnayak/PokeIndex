import { useMemo } from "react"

import { extractIdFromUrl } from "@/lib/formatters"
import type { PokemonListItem } from "@/schemas/pokemon"

interface FilterParams {
  query: string
  sortBy: string
  typePokemonNames: Set<string> | null
  generationSpeciesNames: Set<string> | null
}

export function useFilteredPokemon(
  items: PokemonListItem[],
  params: FilterParams,
): PokemonListItem[] {
  return useMemo(() => {
    const normalizedQuery = params.query.toLowerCase().trim()

    let filtered = normalizedQuery
      ? items.filter((item) => item.name.includes(normalizedQuery))
      : items

    if (params.typePokemonNames) {
      const typeNames = params.typePokemonNames
      filtered = filtered.filter((item) => typeNames.has(item.name))
    }

    if (params.generationSpeciesNames) {
      const genNames = params.generationSpeciesNames
      filtered = filtered.filter((item) => genNames.has(item.name))
    }

    return [...filtered].sort((a, b) => {
      switch (params.sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "-name":
          return b.name.localeCompare(a.name)
        case "id":
        default:
          return extractIdFromUrl(a.url) - extractIdFromUrl(b.url)
      }
    })
  }, [
    items,
    params.query,
    params.sortBy,
    params.typePokemonNames,
    params.generationSpeciesNames,
  ])
}
