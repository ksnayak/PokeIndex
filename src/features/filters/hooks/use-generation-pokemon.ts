import { useQuery } from "@tanstack/react-query"

import { generationQueryOptions } from "@/api/query-options"

export function useGenerationPokemon(
  generationId: number | undefined,
): Set<string> | null {
  const { data } = useQuery({
    ...generationQueryOptions(generationId ?? 1),
    enabled: generationId !== undefined,
  })

  if (generationId === undefined || !data) return null

  return new Set(data.pokemon_species.map((species) => species.name))
}
