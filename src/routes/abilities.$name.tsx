import { createFileRoute, Link, useRouter } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft } from "@phosphor-icons/react"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { Button } from "@/components/ui/button"
import { abilityQueryOptions } from "@/api/query-options"
import { formatPokemonName, extractIdFromUrl } from "@/lib/formatters"

export const Route = createFileRoute("/abilities/$name")({
  component: AbilityDetailPage,
  errorComponent: RouteErrorFallback,
})

function getEnglishEffect(
  entries: readonly { effect: string; short_effect: string; language: { name: string } }[]
): { effect: string; short_effect: string } | undefined {
  return entries.find((e) => e.language.name === "en")
}

function getEnglishFlavorText(
  entries: readonly { flavor_text: string; language: { name: string } }[]
): string | undefined {
  return entries.filter((e) => e.language.name === "en").at(-1)?.flavor_text
}

function AbilityDetailPage() {
  const { name } = Route.useParams()
  const router = useRouter()
  const { data: ability, isLoading, isError } = useQuery(abilityQueryOptions(name))

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-6 h-9 w-24 animate-pulse rounded-full bg-muted" />
        <div className="space-y-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !ability) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </Link>
        <div className="mt-8 text-center">
          <p className="text-destructive">Ability not found.</p>
        </div>
      </div>
    )
  }

  const effectEntry = getEnglishEffect(ability.effect_entries)
  const flavorText = getEnglishFlavorText(ability.flavor_text_entries)

  const regularPokemon = ability.pokemon.filter((p) => !p.is_hidden)
  const hiddenAbilityPokemon = ability.pokemon.filter((p) => p.is_hidden)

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
        <h1 className="mb-2 text-3xl font-bold">{formatPokemonName(ability.name)}</h1>
        {flavorText && (
          <p className="mb-6 text-sm italic text-muted-foreground">{flavorText}</p>
        )}
      </motion.div>

      {effectEntry && (
        <motion.div
          className="mb-6 space-y-3"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">Effect</h2>
            <p className="text-sm text-muted-foreground">{effectEntry.effect}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">Short Effect</h2>
            <p className="text-sm text-muted-foreground">{effectEntry.short_effect}</p>
          </div>
        </motion.div>
      )}

      {regularPokemon.length > 0 && (
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
        >
          <h2 className="mb-3 font-semibold">
            Pokémon with this ability ({regularPokemon.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {regularPokemon.map(({ pokemon: p }) => {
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

      {hiddenAbilityPokemon.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h2 className="mb-3 font-semibold">
            As hidden ability ({hiddenAbilityPokemon.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {hiddenAbilityPokemon.map(({ pokemon: p }) => {
              const pokemonId = extractIdFromUrl(p.url)
              return (
                <Link
                  key={p.name}
                  to="/pokemon/$id"
                  params={{ id: String(pokemonId) }}
                  className="rounded-lg bg-muted/50 px-3 py-1.5 text-sm capitalize transition-colors hover:bg-muted"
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
