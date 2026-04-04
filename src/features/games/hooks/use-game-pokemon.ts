import { useCallback, useMemo } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"

import { pokemonListQueryOptions, pokemonDetailQueryOptions } from "@/api/query-options"
import { POKEMON_TOTAL } from "@/lib/constants"
import { extractIdFromUrl } from "@/lib/formatters"
import type { PokemonListItem } from "@/schemas/pokemon"

export function useGamePokemon() {
  const queryClient = useQueryClient()
  const { data, isPending } = useQuery(pokemonListQueryOptions(POKEMON_TOTAL, 0))

  const allItems = useMemo(() => data?.results ?? [], [data])

  const prefetchBatch = useCallback(
    (ids: number[]) => {
      ids.forEach((id) => {
        queryClient.prefetchQuery(pokemonDetailQueryOptions(id))
      })
    },
    [queryClient],
  )

  const getRandomItems = useCallback(
    (count: number, excludeIds: ReadonlySet<number> = new Set()): PokemonListItem[] => {
      const available = allItems.filter((item) => {
        const id = extractIdFromUrl(item.url)
        return !excludeIds.has(id) && id <= POKEMON_TOTAL
      })

      const result: PokemonListItem[] = []
      const used = new Set<number>()

      while (result.length < count && result.length < available.length) {
        const idx = Math.floor(Math.random() * available.length)
        if (!used.has(idx)) {
          used.add(idx)
          result.push(available[idx])
        }
      }

      return result
    },
    [allItems],
  )

  const getRandomIds = useCallback(
    (count: number, excludeIds: ReadonlySet<number> = new Set()): number[] => {
      const items = getRandomItems(count, excludeIds)
      const ids = items.map((item) => extractIdFromUrl(item.url))
      prefetchBatch(ids)
      return ids
    },
    [getRandomItems, prefetchBatch],
  )

  return {
    isReady: !isPending && allItems.length > 0,
    allItems,
    getRandomItems,
    getRandomIds,
    prefetchBatch,
  }
}
