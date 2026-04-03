import { useQuery } from "@tanstack/react-query"

import { evolutionChainQueryOptions, speciesQueryOptions } from "@/api/query-options"
import { extractIdFromUrl } from "@/lib/formatters"
import type { ChainLink } from "@/schemas/evolution"

export interface EvolutionNode {
  id: number
  name: string
  trigger: string | null
  minLevel: number | null
  item: string | null
  children: EvolutionNode[]
}

function flattenChain(link: ChainLink): EvolutionNode {
  const detail = link.evolution_details[0] ?? null

  return {
    id: extractIdFromUrl(link.species.url),
    name: link.species.name,
    trigger: detail?.trigger.name ?? null,
    minLevel: detail?.min_level ?? null,
    item: detail?.item?.name ?? null,
    children: link.evolves_to.map(flattenChain),
  }
}

export function useEvolutionChain(speciesId: number | string) {
  const {
    data: speciesData,
    isLoading: speciesLoading,
    isError: speciesError,
  } = useQuery(speciesQueryOptions(speciesId))

  const chainId = speciesData
    ? extractIdFromUrl(speciesData.evolution_chain.url)
    : undefined

  const {
    data: chainData,
    isLoading: chainLoading,
    isError: chainError,
  } = useQuery({
    ...evolutionChainQueryOptions(chainId!),
    enabled: !!chainId,
  })

  const data = chainData ? flattenChain(chainData.chain) : undefined

  return {
    data,
    isLoading: speciesLoading || chainLoading,
    isError: speciesError || chainError,
  }
}
