import { useState, useEffect } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Scales, UserPlus } from "@phosphor-icons/react"
import { toast } from "sonner"

import { CryPlayer } from "@/features/pokemon/components/cry-player"
import { PokemonShareCard } from "@/features/pokemon/components/pokemon-share-card"

import { TYPE_COLORS, TYPE_TEXT_COLORS } from "@/lib/constants"
import {
  formatHeight,
  formatPokemonId,
  formatPokemonName,
  formatWeight,
} from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { EvolutionChain } from "@/features/evolution/components/evolution-chain"
import { FavoriteButton } from "@/features/favorites/components/favorite-button"
import { PokemonAbilities } from "@/features/pokemon/components/pokemon-abilities"
import { PokemonAlternateForms } from "@/features/pokemon/components/pokemon-alternate-forms"
import { PokemonEncounters } from "@/features/pokemon/components/pokemon-encounters"
import { PokemonMoves } from "@/features/pokemon/components/pokemon-moves"
import { PokemonStats } from "@/features/pokemon/components/pokemon-stats"
import { SpriteGallery } from "@/features/pokemon/components/sprite-gallery"
import {
  usePokemonDetail,
  usePokemonSpecies,
} from "@/features/pokemon/hooks/use-pokemon-detail"
import { TypeMatchupGrid } from "@/features/type-effectiveness/components/type-matchup-grid"
import { useAnalyticsStore } from "@/store/analytics"
import { useCompareStore } from "@/store/compare"
import { usePokedexTrackerStore } from "@/store/pokedex-tracker"
import { useTeamStore } from "@/store/team"

export const Route = createFileRoute("/pokemon/$id")({
  component: PokemonDetailPage,
  errorComponent: RouteErrorFallback,
})

type Tab = "stats" | "abilities" | "moves" | "matchups" | "locations"

const TABS: readonly { id: Tab; label: string }[] = [
  { id: "stats", label: "Stats" },
  { id: "abilities", label: "Abilities" },
  { id: "moves", label: "Moves" },
  { id: "matchups", label: "Matchups" },
  { id: "locations", label: "Locations" },
]

function getEnglishFlavorText(
  entries: readonly { flavor_text: string; language: { name: string } }[]
): string | undefined {
  const entry = entries.find((e) => e.language.name === "en")
  return entry?.flavor_text.replace(/[\f\n\r]/g, " ")
}

const TYPE_BG_COLORS: Record<string, string> = {
  normal: "bg-stone-400/20",
  fire: "bg-orange-500/20",
  water: "bg-blue-500/20",
  electric: "bg-yellow-400/20",
  grass: "bg-green-500/20",
  ice: "bg-cyan-400/20",
  fighting: "bg-red-700/20",
  poison: "bg-purple-500/20",
  ground: "bg-amber-600/20",
  flying: "bg-indigo-400/20",
  psychic: "bg-pink-500/20",
  bug: "bg-lime-500/20",
  rock: "bg-yellow-700/20",
  ghost: "bg-purple-700/20",
  dragon: "bg-violet-700/20",
  dark: "bg-neutral-700/20",
  steel: "bg-slate-400/20",
  fairy: "bg-pink-300/20",
}

function DetailSkeleton() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-4 sm:py-6 md:py-8">
      <div className="mb-4 h-9 w-24 animate-pulse rounded-full bg-muted sm:mb-6" />
      <div className="flex flex-col items-center gap-5 sm:gap-8 md:flex-row md:items-start">
        <div className="h-48 w-48 animate-pulse rounded-2xl bg-muted sm:h-56 sm:w-56 md:h-72 md:w-72" />
        <div className="flex flex-1 flex-col gap-4">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-6 w-32 animate-pulse rounded-lg bg-muted" />
          <div className="flex gap-2">
            <div className="h-7 w-16 animate-pulse rounded-full bg-muted" />
            <div className="h-7 w-16 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="flex gap-6">
            <div className="h-6 w-24 animate-pulse rounded-lg bg-muted" />
            <div className="h-6 w-24 animate-pulse rounded-lg bg-muted" />
          </div>
          <div className="mt-4 space-y-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-5 animate-pulse rounded-lg bg-muted"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PokemonDetailPage() {
  const { id } = Route.useParams()
  const [activeTab, setActiveTab] = useState<Tab>("stats")

  const {
    data: pokemon,
    isLoading: pokemonLoading,
    error: pokemonError,
  } = usePokemonDetail(id)

  const { data: species } = usePokemonSpecies(id)

  const recordView = useAnalyticsStore((s) => s.recordView)
  const markVisited = usePokedexTrackerStore((s) => s.markVisited)
  const addToCompare = useCompareStore((s) => s.add)
  const isInCompare = useCompareStore((s) => s.isInCompare)
  const { addMember, createTeam, setActiveTeam, activeTeamId, teams } = useTeamStore()

  useEffect(() => {
    if (pokemon) {
      recordView(pokemon.id)
      markVisited(pokemon.id)
    }
  }, [pokemon, recordView, markVisited])

  const handleAddToCompare = () => {
    if (!pokemon) return
    addToCompare(pokemon.id)
    toast.success(`${formatPokemonName(pokemon.name)} added to compare`)
  }

  const handleAddToTeam = () => {
    if (!pokemon) return
    let teamId = activeTeamId
    if (!teamId || !teams.some((t) => t.id === teamId)) {
      teamId = createTeam("Team 1")
      setActiveTeam(teamId)
    }
    addMember(teamId, pokemon.id)
    toast.success(`${formatPokemonName(pokemon.name)} added to team`)
  }


  if (pokemonLoading) {
    return <DetailSkeleton />
  }

  if (pokemonError || !pokemon) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </Link>
        <div className="mt-8 text-center">
          <p className="text-lg text-destructive">
            Failed to load Pokemon data.
          </p>
        </div>
      </div>
    )
  }

  const flavorText = species
    ? getEnglishFlavorText(species.flavor_text_entries)
    : undefined

  const primaryType = pokemon.types[0]?.type.name ?? "normal"
  const spriteTypeColor = TYPE_BG_COLORS[primaryType] ?? "bg-muted/50"

  return (
    <div className="container mx-auto max-w-4xl px-4 py-4 sm:py-6 md:py-8">
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Link to="/">
          <Button variant="ghost" size="sm" className="mb-4 sm:mb-6">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </Link>
      </motion.div>

      <div className="flex flex-col items-center gap-5 sm:gap-8 md:flex-row md:items-start">
        <motion.div
          className="w-full flex justify-center md:w-auto"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <SpriteGallery
            sprites={pokemon.sprites}
            name={pokemon.name}
            typeColor={spriteTypeColor}
            pokemonId={pokemon.id}
          />
        </motion.div>

        <div className="flex w-full flex-1 flex-col gap-3 sm:gap-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <span className="text-base font-medium text-muted-foreground sm:text-lg">
              {formatPokemonId(pokemon.id)}
            </span>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold sm:text-2xl md:text-3xl">
                {formatPokemonName(pokemon.name)}
              </h1>
              <CryPlayer
                latestCry={pokemon.cries.latest}
                legacyCry={pokemon.cries.legacy}
              />
            </div>
          </motion.div>

          <motion.div
            className="flex flex-wrap items-center gap-1"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAddToCompare}
              disabled={isInCompare(pokemon.id)}
              aria-label="Add to compare"
            >
              <Scales className="size-4" />
              <span className="hidden sm:inline">Compare</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAddToTeam}
              aria-label="Add to team"
            >
              <UserPlus className="size-4" />
              <span className="hidden sm:inline">Team</span>
            </Button>
            <FavoriteButton
              pokemonId={pokemon.id}
              pokemonName={formatPokemonName(pokemon.name)}
              size="md"
            />
            <PokemonShareCard pokemon={pokemon} />
          </motion.div>

          <motion.div
            className="flex flex-wrap gap-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
          >
            {pokemon.types.map((t) => (
              <span
                key={t.type.name}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-medium capitalize",
                  TYPE_COLORS[t.type.name] ?? "bg-gray-400",
                  TYPE_TEXT_COLORS[t.type.name] ?? "text-white"
                )}
              >
                {t.type.name}
              </span>
            ))}
            {species?.is_legendary && (
              <motion.span
                className="rounded-full bg-amber-500/20 px-3 py-1 text-sm font-medium text-amber-600 dark:text-amber-400"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
              >
                Legendary
              </motion.span>
            )}
            {species?.is_mythical && (
              <motion.span
                className="rounded-full bg-purple-500/20 px-3 py-1 text-sm font-medium text-purple-600 dark:text-purple-400"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
              >
                Mythical
              </motion.span>
            )}
            {species?.is_baby && (
              <motion.span
                className="rounded-full bg-pink-500/20 px-3 py-1 text-sm font-medium text-pink-600 dark:text-pink-400"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
              >
                Baby
              </motion.span>
            )}
          </motion.div>

          <motion.div
            className="flex gap-6 text-sm text-muted-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <span>Height: {formatHeight(pokemon.height)}</span>
            <span>Weight: {formatWeight(pokemon.weight)}</span>
          </motion.div>

          {flavorText && (
            <motion.p
              className="text-sm italic text-muted-foreground"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.25 }}
            >
              {flavorText}
            </motion.p>
          )}

          <motion.div
            className="mt-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <div role="tablist" className="flex gap-1 border-b overflow-x-auto scrollbar-none">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`tabpanel-${tab.id}`}
                  id={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative shrink-0 px-4 py-2 text-sm font-medium transition-colors",
                    activeTab === tab.id
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                      layoutId="tab-indicator"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                role="tabpanel"
                id={`tabpanel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                className="mt-4"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15, ease: "easeInOut" }}
              >
                {activeTab === "stats" && (
                  <PokemonStats stats={pokemon.stats} />
                )}
                {activeTab === "abilities" && (
                  <PokemonAbilities abilities={pokemon.abilities} />
                )}
                {activeTab === "moves" && (
                  <PokemonMoves moves={pokemon.moves} />
                )}
                {activeTab === "matchups" && (
                  <TypeMatchupGrid
                    types={pokemon.types.map((t) => t.type.name)}
                  />
                )}
                {activeTab === "locations" && (
                  <PokemonEncounters pokemonId={id} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <EvolutionChain speciesId={id} />

      {species && species.varieties.length > 1 && (
        <PokemonAlternateForms varieties={species.varieties} />
      )}
    </div>
  )
}
