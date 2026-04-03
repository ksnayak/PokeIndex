import { useQuery } from "@tanstack/react-query"

import { pokemonDetailQueryOptions, speciesQueryOptions } from "@/api/query-options"

export function usePokemonDetail(id: number | string) {
  return useQuery({
    ...pokemonDetailQueryOptions(id),
    enabled: id !== 0 && id !== "0" && id !== "",
  })
}

export function usePokemonSpecies(id: number | string) {
  return useQuery({
    ...speciesQueryOptions(id),
    enabled: id !== 0 && id !== "0" && id !== "",
  })
}
