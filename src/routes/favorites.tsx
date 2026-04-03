import { createFileRoute } from "@tanstack/react-router"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"

import { EmptyState } from "@/components/shared/empty-state"
import { PokemonGrid } from "@/features/pokemon/components/pokemon-grid"
import { useFavoritesStore } from "@/store/favorites"

export const Route = createFileRoute("/favorites")({
  component: FavoritesPage,
  errorComponent: RouteErrorFallback,
})

function FavoritesPage() {
  const ids = useFavoritesStore((s) => s.ids)

  const items = ids.map((id) => ({
    name: String(id),
    url: `https://pokeapi.co/api/v2/pokemon/${id}/`,
  }))

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-3xl">Favorites</h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {ids.length} Pok&eacute;mon saved
        </p>
      </motion.div>
      {ids.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          description="Browse the Pok&eacute;dex and tap the heart to save your favorites"
        />
      ) : (
        <PokemonGrid items={items} />
      )}
    </div>
  )
}
