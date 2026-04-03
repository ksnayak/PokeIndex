import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

import { GENERATION_RANGES, POKEMON_TOTAL } from "@/lib/constants"

interface PokedexTrackerState {
  visitedIds: number[]
  markVisited: (id: number) => void
  getCompletionForGen: (genId: number) => { visited: number; total: number }
  getOverallCompletion: () => { visited: number; total: number }
  hasVisited: (id: number) => boolean
}

export const usePokedexTrackerStore = create<PokedexTrackerState>()(
  persist(
    (set, get) => ({
      visitedIds: [],
      markVisited: (id: number) => {
        const { visitedIds } = get()
        if (!visitedIds.includes(id)) {
          set({ visitedIds: [...visitedIds, id] })
        }
      },
      hasVisited: (id: number) => {
        const visited = new Set(get().visitedIds)
        return visited.has(id)
      },
      getCompletionForGen: (genId: number) => {
        const gen = GENERATION_RANGES.find((g) => g.id === genId)
        if (!gen) return { visited: 0, total: 0 }
        const total = gen.end - gen.start + 1
        const visited = get().visitedIds.filter(
          (id) => id >= gen.start && id <= gen.end,
        ).length
        return { visited, total }
      },
      getOverallCompletion: () => {
        const visited = get().visitedIds.filter((id) => id >= 1 && id <= POKEMON_TOTAL).length
        return { visited, total: POKEMON_TOTAL }
      },
    }),
    {
      name: "pokeindex-pokedex-tracker",
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
