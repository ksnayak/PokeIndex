import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { useQueries } from "@tanstack/react-query"
import { motion } from "motion/react"
import { Eye, Heart, ChartBar } from "@phosphor-icons/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { useAnalyticsStore } from "@/store/analytics"
import { useFavoritesStore } from "@/store/favorites"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/stats")({
  component: StatsPage,
  errorComponent: RouteErrorFallback,
})

const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
}

function StatsPage() {
  const getMostViewed = useAnalyticsStore((s) => s.getMostViewed)
  const viewCounts = useAnalyticsStore((s) => s.viewCounts)
  const favoriteIds = useFavoritesStore((s) => s.ids)

  const mostViewed = getMostViewed(10)
  const totalUniqueViewed = Object.keys(viewCounts).length
  const totalFavorites = favoriteIds.length

  const mostViewedQueries = useQueries({
    queries: mostViewed.map((entry) => pokemonDetailQueryOptions(entry.id)),
  })

  const favoriteQueries = useQueries({
    queries: favoriteIds.slice(0, 12).map((id) => pokemonDetailQueryOptions(id)),
  })

  const maxViewCount = mostViewed.length > 0 ? mostViewed[0].count : 0

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-heading text-2xl font-bold sm:text-3xl">Stats</h1>
        <p className="text-muted-foreground mt-1">Your Pokedex analytics</p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <MetricCard
          icon={<Eye size={20} />}
          label="Unique Pokemon Viewed"
          value={totalUniqueViewed}
          delay={0.1}
        />
        <MetricCard
          icon={<Heart size={20} weight="fill" />}
          label="Favorites Saved"
          value={totalFavorites}
          delay={0.2}
        />
      </div>

      <motion.section
        className="mt-8"
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <h2 className="text-heading text-xl font-semibold">Most Viewed Pokemon</h2>
        {mostViewed.length === 0 ? (
          <EmptyState
            icon={<ChartBar size={32} />}
            message="No views recorded yet. Start exploring Pokemon!"
          />
        ) : (
          <div className="mt-4 space-y-2">
            {mostViewed.map((entry, index) => {
              const query = mostViewedQueries[index]
              const pokemon = query?.data
              const barWidth = maxViewCount > 0 ? (entry.count / maxViewCount) * 100 : 0

              return (
                <motion.div
                  key={entry.id}
                  className={cn(
                    "bg-card/80 relative overflow-hidden rounded-2xl border p-3 backdrop-blur-sm",
                  )}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ duration: 0.3, delay: 0.35 + index * 0.06 }}
                >
                  <div
                    className="bg-primary/8 absolute inset-y-0 left-0 rounded-2xl"
                    style={{ width: `${barWidth}%` }}
                  />
                  <div className="relative flex items-center gap-3">
                    <span className="text-muted-foreground w-6 text-right text-sm font-medium">
                      {index + 1}
                    </span>
                    {pokemon ? (
                      <img
                        src={pokemon.sprites.front_default ?? ""}
                        alt={pokemon.name}
                        className="size-10"
                        width={40}
                        height={40}
                      />
                    ) : (
                      <div className="bg-muted size-10 animate-pulse rounded-full" />
                    )}
                    <span className="font-medium">
                      {pokemon ? formatPokemonName(pokemon.name) : `#${entry.id}`}
                    </span>
                    <span className="text-muted-foreground ml-auto text-sm tabular-nums">
                      {entry.count} {entry.count === 1 ? "view" : "views"}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.section>

      <motion.section
        className="mt-8"
        initial="hidden"
        animate="visible"
        variants={sectionVariants}
        transition={{ duration: 0.4, delay: 0.5 }}
      >
        <h2 className="text-heading text-xl font-semibold">Favorites</h2>
        {favoriteIds.length === 0 ? (
          <EmptyState
            icon={<Heart size={32} />}
            message="No favorites yet. Tap the heart on any Pokemon!"
          />
        ) : (
          <div className="bg-card/80 mt-4 rounded-2xl border p-4 backdrop-blur-sm">
            <p className="text-muted-foreground mb-3 text-sm">
              <span className="text-foreground text-2xl font-bold">{totalFavorites}</span>{" "}
              {totalFavorites === 1 ? "favorite" : "favorites"} saved
            </p>
            <div className="flex flex-wrap gap-2">
              {favoriteQueries.map((query, index) => {
                const pokemon = query.data
                const id = favoriteIds[index]
                return (
                  <motion.div
                    key={id}
                    className="bg-muted/50 flex size-16 items-center justify-center rounded-xl"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: 0.55 + index * 0.04 }}
                  >
                    {pokemon ? (
                      <img
                        src={pokemon.sprites.front_default ?? ""}
                        alt={pokemon.name}
                        className="size-12"
                        width={48}
                        height={48}
                      />
                    ) : (
                      <div className="bg-muted size-12 animate-pulse rounded-full" />
                    )}
                  </motion.div>
                )
              })}
              {favoriteIds.length > 12 && (
                <div className="bg-muted/50 flex size-16 items-center justify-center rounded-xl">
                  <span className="text-muted-foreground text-xs font-medium">
                    +{favoriteIds.length - 12} more
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.section>
    </div>
  )
}

interface MetricCardProps {
  icon: React.ReactNode
  label: string
  value: number
  delay: number
}

function MetricCard({ icon, label, value, delay }: MetricCardProps) {
  return (
    <motion.div
      className="bg-card/80 rounded-2xl border p-5 backdrop-blur-sm"
      initial="hidden"
      animate="visible"
      variants={sectionVariants}
      transition={{ duration: 0.4, delay }}
    >
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-4xl font-bold tabular-nums">{value}</p>
    </motion.div>
  )
}

interface EmptyStateProps {
  icon: React.ReactNode
  message: string
}

function EmptyState({ icon, message }: EmptyStateProps) {
  return (
    <div className="bg-card/80 mt-4 flex flex-col items-center gap-3 rounded-2xl border px-6 py-10 backdrop-blur-sm">
      <div className="text-muted-foreground/50">{icon}</div>
      <p className="text-muted-foreground text-sm">{message}</p>
    </div>
  )
}
