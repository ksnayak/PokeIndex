import { useQuery } from "@tanstack/react-query"

import { pokemonListQueryOptions } from "@/api/query-options"
import { POKEMON_TOTAL } from "@/lib/constants"

export function usePokemonList() {
  return useQuery(pokemonListQueryOptions(POKEMON_TOTAL, 0))
}
