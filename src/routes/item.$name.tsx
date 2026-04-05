import { ArrowLeft, Bag, CurrencyDollar, Star, Tag } from "@phosphor-icons/react"
import { Link, createFileRoute, useRouter } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { Button } from "@/components/ui/button"
import { itemQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"

export const Route = createFileRoute("/item/$name")({
  component: ItemDetailPage,
  errorComponent: RouteErrorFallback,
})

function ItemDetailPage() {
  const { name } = Route.useParams()
  const router = useRouter()
  const { data: item, isPending, isError } = useQuery(itemQueryOptions(name))

  if (isPending) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (isError || !item) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-muted-foreground">Item not found.</p>
        <Link to="/items">
          <Button variant="ghost" className="mt-4">Back to Items</Button>
        </Link>
      </div>
    )
  }

  const englishEffect = item.effect_entries.find((e) => e.language.name === "en")
  const englishFlavor = item.flavor_text_entries.find((e) => e.language.name === "en")

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-6 flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.history.back()}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
        </div>

        {/* Hero card */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-border/50 bg-card/80 p-6">
          <div className="flex items-center gap-5">
            {item.sprites.default ? (
              <div className="flex size-20 items-center justify-center rounded-xl bg-muted/60">
                <img
                  src={item.sprites.default}
                  alt={item.name}
                  className="size-16 object-contain"
                />
              </div>
            ) : (
              <div className="flex size-20 items-center justify-center rounded-xl bg-muted/60">
                <Bag weight="duotone" className="size-8 text-muted-foreground" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-2xl font-bold">{formatPokemonName(item.name)}</h1>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/50 px-2.5 py-0.5 text-xs font-medium">
                  <Tag className="size-3" />
                  {formatPokemonName(item.category.name)}
                </span>
                {item.cost > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/50 px-2.5 py-0.5 text-xs font-medium">
                    <CurrencyDollar className="size-3 text-yellow-500" />
                    {item.cost.toLocaleString()}
                  </span>
                )}
                {item.fling_power != null && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/50 px-2.5 py-0.5 text-xs font-medium">
                    <Star className="size-3 text-orange-500" />
                    Fling {item.fling_power}
                  </span>
                )}
              </div>
              {item.attributes.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.attributes.map((attr) => (
                    <span
                      key={attr.name}
                      className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
                    >
                      {formatPokemonName(attr.name)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Effect */}
        {englishEffect && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-4 rounded-2xl border border-border/50 bg-card/60 p-5"
          >
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Effect
            </h2>
            <p className="text-sm leading-relaxed">{englishEffect.effect}</p>
            {englishEffect.short_effect && (
              <p className="mt-2 text-xs text-muted-foreground">{englishEffect.short_effect}</p>
            )}
          </motion.div>
        )}

        {/* Flavor text */}
        {englishFlavor && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-border/50 bg-card/60 p-5"
          >
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </h2>
            <p className="text-sm italic leading-relaxed text-muted-foreground">
              &ldquo;{englishFlavor.text.replace(/\n/g, " ")}&rdquo;
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}
