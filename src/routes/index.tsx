import { createFileRoute } from "@tanstack/react-router"
import { motion } from "motion/react"
import { zodValidator } from "@tanstack/zod-adapter"
import { z } from "zod"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { ScrollToTop } from "@/components/shared/scroll-to-top"
import { GenerationFilter } from "@/features/filters/components/generation-filter"
import { SearchInput } from "@/features/filters/components/search-input"
import { SortSelect } from "@/features/filters/components/sort-select"
import { TypeFilter } from "@/features/filters/components/type-filter"
import { useFilteredPokemon } from "@/features/filters/hooks/use-filtered-pokemon"
import { useGenerationPokemon } from "@/features/filters/hooks/use-generation-pokemon"
import { useTypePokemon } from "@/features/filters/hooks/use-type-pokemon"
import { PokemonGrid } from "@/features/pokemon/components/pokemon-grid"
import { usePokemonList } from "@/features/pokemon/hooks/use-pokemon-list"

const searchSchema = z.object({
  q: z.string().optional(),
  types: z.array(z.string()).optional(),
  sort: z.string().optional(),
  gen: z.number().optional(),
})

export const Route = createFileRoute("/")({
  component: HomePage,
  errorComponent: RouteErrorFallback,
  validateSearch: zodValidator(searchSchema),
})

function HomePage() {
  const { data, isPending, isError, error } = usePokemonList()
  const { q, types, sort, gen } = Route.useSearch()
  const navigate = Route.useNavigate()

  const results = data?.results ?? []
  const sortBy = sort ?? "id"
  const selectedTypes = types ?? []

  const typePokemonNames = useTypePokemon(selectedTypes)
  const generationSpeciesNames = useGenerationPokemon(gen)

  const filteredItems = useFilteredPokemon(results, {
    query: q ?? "",
    sortBy,
    typePokemonNames,
    generationSpeciesNames,
  })

  function handleQueryChange(value: string) {
    navigate({
      search: (prev) => ({
        ...prev,
        q: value || undefined,
      }),
      replace: true,
    })
  }

  function handleTypesChange(value: string[]) {
    navigate({
      search: (prev) => ({
        ...prev,
        types: value.length > 0 ? value : undefined,
      }),
      replace: true,
    })
  }

  function handleSortChange(value: string) {
    navigate({
      search: (prev) => ({
        ...prev,
        sort: value === "id" ? undefined : value,
      }),
      replace: true,
    })
  }

  function handleGenerationChange(value: number | undefined) {
    navigate({
      search: (prev) => ({
        ...prev,
        gen: value,
      }),
      replace: true,
    })
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="mb-1 text-2xl font-bold sm:text-3xl">Pok&eacute;dex</h1>
      </motion.div>
      <motion.p
        className="text-muted-foreground mb-4 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {data
          ? `${filteredItems.length} of ${data.count} Pok\u00e9mon`
          : "Loading..."}
      </motion.p>

      <motion.div
        className="mb-6 space-y-3"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            value={q ?? ""}
            onChange={handleQueryChange}
            suggestions={results}
          />
          <SortSelect value={sortBy} onChange={handleSortChange} />
          <GenerationFilter value={gen} onChange={handleGenerationChange} />
        </div>
        <TypeFilter selected={types ?? []} onChange={handleTypesChange} />
      </motion.div>

      {isError && (
        <div className="py-8 text-center">
          <p className="text-destructive">{error.message}</p>
        </div>
      )}
      <PokemonGrid items={filteredItems} isLoading={isPending} />
      <ScrollToTop />
    </div>
  )
}
