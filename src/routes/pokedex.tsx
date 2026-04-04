import { useState } from "react"

import { createFileRoute, Link } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"
import { CaretDown, CaretUp } from "@phosphor-icons/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { GENERATION_RANGES } from "@/lib/constants"
import { formatPokemonId } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { usePokedexTrackerStore } from "@/store/pokedex-tracker"

export const Route = createFileRoute("/pokedex")({
  component: PokedexTrackerPage,
  errorComponent: RouteErrorFallback,
})

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100)
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full bg-primary"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  )
}

function GenerationCard({ genId }: { genId: number }) {
  const [expanded, setExpanded] = useState(false)
  const gen = GENERATION_RANGES.find((g) => g.id === genId)!
  const { getCompletionForGen, hasVisited } = usePokedexTrackerStore()
  const { visited, total } = getCompletionForGen(genId)
  const pct = total === 0 ? 0 : Math.round((visited / total) * 100)

  const pokemonIds = Array.from(
    { length: gen.end - gen.start + 1 },
    (_, i) => gen.start + i,
  )

  return (
    <motion.div
      className="overflow-hidden rounded-2xl border bg-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/30"
        aria-expanded={expanded}
      >
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <span className="font-semibold">{gen.name}</span>
              <span className="ml-2 text-sm text-muted-foreground">({gen.region})</span>
            </div>
            <span className="text-sm font-medium">
              {visited}/{total}
              <span className="ml-1 text-muted-foreground">({pct}%)</span>
            </span>
          </div>
          <ProgressBar value={visited} max={total} />
        </div>
        <div className="shrink-0 text-muted-foreground">
          {expanded ? <CaretUp className="size-4" /> : <CaretDown className="size-4" />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-6 gap-1.5 p-4 pt-0 sm:grid-cols-8 md:grid-cols-12">
              {pokemonIds.map((id) => {
                const visited = hasVisited(id)
                return (
                  <Link
                    key={id}
                    to="/pokemon/$id"
                    params={{ id: String(id) }}
                    title={formatPokemonId(id)}
                    className="group flex flex-col items-center"
                  >
                    <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-muted/50 transition-colors group-hover:bg-muted">
                      <img
                        src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                        alt={formatPokemonId(id)}
                        loading="lazy"
                        className={cn(
                          "h-full w-full object-contain transition-all",
                          visited ? "opacity-100" : "opacity-30 grayscale",
                        )}
                      />
                    </div>
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function PokedexTrackerPage() {
  const { getOverallCompletion } = usePokedexTrackerStore()
  const { visited, total } = getOverallCompletion()
  const overallPct = Math.round((visited / total) * 100)

  return (
    <div className="container mx-auto max-w-3xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="mb-1 text-2xl font-bold sm:text-3xl">Pokédex Tracker</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          Track your Pokémon discovery progress
        </p>
      </motion.div>

      <motion.div
        className="mb-8 rounded-2xl border bg-card p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="font-semibold text-lg">Overall Progress</span>
          <span className="text-2xl font-bold text-primary">{overallPct}%</span>
        </div>
        <ProgressBar value={visited} max={total} />
        <p className="mt-2 text-sm text-muted-foreground">
          {visited} of {total} Pokémon visited
        </p>
      </motion.div>

      <div className="space-y-3">
        {GENERATION_RANGES.map((gen) => (
          <GenerationCard key={gen.id} genId={gen.id} />
        ))}
      </div>
    </div>
  )
}
