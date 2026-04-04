import { createFileRoute, Link, useRouter } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft } from "@phosphor-icons/react"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { TypeBadge } from "@/components/shared/type-badge"
import { Button } from "@/components/ui/button"
import { moveQueryOptions } from "@/api/query-options"
import { TYPE_COLORS, TYPE_TEXT_COLORS } from "@/lib/constants"
import { formatPokemonName, extractIdFromUrl } from "@/lib/formatters"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/moves/$name")({
  component: MoveDetailPage,
  errorComponent: RouteErrorFallback,
})

function getEnglishEffect(
  entries: readonly { effect: string; short_effect: string; language: { name: string } }[]
): { effect: string; short_effect: string } | undefined {
  return entries.find((e) => e.language.name === "en")
}

function getEnglishFlavorText(
  entries: readonly { flavor_text: string; language: { name: string }; version_group: { name: string } }[]
): string | undefined {
  const latest = entries.filter((e) => e.language.name === "en").at(-1)
  return latest?.flavor_text
}

function MoveDetailPage() {
  const { name } = Route.useParams()
  const router = useRouter()
  const { data: move, isLoading, isError } = useQuery(moveQueryOptions(name))

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 h-9 w-24 animate-pulse rounded-full bg-muted" />
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !move) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </Link>
        <div className="mt-8 text-center">
          <p className="text-destructive">Move not found.</p>
        </div>
      </div>
    )
  }

  const effectEntry = getEnglishEffect(move.effect_entries)
  const flavorText = getEnglishFlavorText(move.flavor_text_entries)
  const typeName = move.type.name
  const typeColor = TYPE_COLORS[typeName] ?? "bg-gray-400"
  const typeTextColor = TYPE_TEXT_COLORS[typeName] ?? "text-white"

  const stats = [
    { label: "Type", value: <TypeBadge type={typeName} /> },
    { label: "Category", value: <span className="capitalize">{move.damage_class.name}</span> },
    { label: "Power", value: move.power ?? "—" },
    { label: "Accuracy", value: move.accuracy != null ? `${move.accuracy}%` : "—" },
    { label: "PP", value: move.pp ?? "—" },
  ]

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Button variant="ghost" size="sm" onClick={() => router.history.back()} className="mb-6 gap-1.5">
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-2 flex items-center gap-3">
          <h1 className="text-3xl font-bold">{formatPokemonName(move.name)}</h1>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-sm font-medium capitalize",
              typeColor,
              typeTextColor,
            )}
          >
            {typeName}
          </span>
        </div>

        {flavorText && (
          <p className="mb-6 text-sm italic text-muted-foreground">{flavorText}</p>
        )}
      </motion.div>

      <motion.div
        className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-xl border bg-card p-3 text-center">
            <p className="mb-1 text-xs text-muted-foreground">{label}</p>
            <div className="text-sm font-semibold">{value}</div>
          </div>
        ))}
      </motion.div>

      {effectEntry && (
        <motion.div
          className="mb-6 rounded-xl border bg-card p-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <h2 className="mb-2 font-semibold">Effect</h2>
          <p className="text-sm text-muted-foreground">{effectEntry.effect}</p>
        </motion.div>
      )}

      {move.learned_by_pokemon.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h2 className="mb-3 font-semibold">
            Learned by ({move.learned_by_pokemon.length} Pokémon)
          </h2>
          <div className="flex flex-wrap gap-2">
            {move.learned_by_pokemon.map((p) => {
              const pokemonId = extractIdFromUrl(p.url)
              return (
                <Link
                  key={p.name}
                  to="/pokemon/$id"
                  params={{ id: String(pokemonId) }}
                  className="rounded-lg bg-muted px-3 py-1.5 text-sm capitalize transition-colors hover:bg-muted/70"
                >
                  {formatPokemonName(p.name)}
                </Link>
              )
            })}
          </div>
        </motion.div>
      )}
    </div>
  )
}
