import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { motion, AnimatePresence } from "motion/react"
import { X } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { CompareView } from "@/features/compare/components/compare-view"
import { PokemonSearchPicker } from "@/features/compare/components/pokemon-search-picker"
import { StatRadarChart } from "@/features/compare/components/stat-radar-chart"
import { TypeMatchupDiff } from "@/features/compare/components/type-matchup-diff"
import { usePokemonDetail } from "@/features/pokemon/hooks/use-pokemon-detail"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { useCompareStore } from "@/store/compare"

export const Route = createFileRoute("/compare")({
  component: ComparePage,
  errorComponent: RouteErrorFallback,
})

function SlotCard({
  slot,
  pokemonId,
}: {
  slot: 0 | 1
  pokemonId: number | null
}) {
  const { add, remove } = useCompareStore()
  const { data: pokemon, isLoading } = usePokemonDetail(pokemonId ?? 0)
  const enabled = pokemonId !== null

  if (!enabled) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed",
          "border-border p-6"
        )}
      >
        <p className="text-sm text-muted-foreground">
          Select Pokemon {slot + 1}
        </p>
        <PokemonSearchPicker onSelect={add} />
      </motion.div>
    )
  }

  if (isLoading || !pokemon) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-border p-6">
        <div className="size-8 animate-spin rounded-full border-2 border-muted border-t-foreground" />
      </div>
    )
  }

  const sprite =
    pokemon.sprites.other["official-artwork"].front_default ??
    pokemon.sprites.front_default

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative flex flex-col items-center gap-2 rounded-2xl border border-border p-4"
    >
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={() => remove(slot)}
        className="absolute right-2 top-2"
      >
        <X className="size-4" />
      </Button>
      {sprite && (
        <img
          src={sprite}
          alt={pokemon.name}
          className="size-20 object-contain"
        />
      )}
      <p className="text-sm font-semibold capitalize">
        {formatPokemonName(pokemon.name)}
      </p>
    </motion.div>
  )
}

function ComparePage() {
  const { slots, clear } = useCompareStore()
  const [slot0, slot1] = slots

  const { data: pokemon1, isLoading: loading1 } = usePokemonDetail(slot0 ?? 0)
  const { data: pokemon2, isLoading: loading2 } = usePokemonDetail(slot1 ?? 0)

  const bothSelected = slot0 !== null && slot1 !== null
  const bothLoaded = bothSelected && pokemon1 && pokemon2 && !loading1 && !loading2

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Compare</h1>
          <p className="text-muted-foreground mt-1">
            Compare two Pok&eacute;mon side by side
          </p>
        </div>
        {(slot0 !== null || slot1 !== null) && (
          <Button variant="outline" size="sm" onClick={clear}>
            Clear All
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!bothLoaded ? (
          <motion.div
            key="selection"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <SlotCard slot={0} pokemonId={slot0} />
            <SlotCard slot={1} pokemonId={slot1} />
          </motion.div>
        ) : (
          <motion.div
            key="comparison"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-10"
          >
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => useCompareStore.getState().remove(0)}
                className="max-w-35 sm:max-w-none"
              >
                <span className="truncate">Change {formatPokemonName(pokemon1.name)}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => useCompareStore.getState().remove(1)}
                className="max-w-35 sm:max-w-none"
              >
                <span className="truncate">Change {formatPokemonName(pokemon2.name)}</span>
              </Button>
            </div>
            <CompareView pokemon1={pokemon1} pokemon2={pokemon2} />
            <StatRadarChart pokemon1={pokemon1} pokemon2={pokemon2} />
            <TypeMatchupDiff pokemon1={pokemon1} pokemon2={pokemon2} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
