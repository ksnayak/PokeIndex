import { useMemo, useState } from "react"

import { Bag, MagnifyingGlass } from "@phosphor-icons/react"
import { Link, createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useWindowVirtualizer } from "@tanstack/react-virtual"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { itemListQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"

export const Route = createFileRoute("/items")({
  component: ItemsPage,
  errorComponent: RouteErrorFallback,
})

function ItemsPage() {
  const [search, setSearch] = useState("")
  const { data, isPending } = useQuery(itemListQueryOptions())

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/\s+/g, "-")
    const all = data?.results ?? []
    if (!q) return all
    return all.filter((item) => item.name.includes(q))
  }, [data, search])

  const virtualizer = useWindowVirtualizer({
    count: filtered.length,
    estimateSize: () => 52,
    overscan: 12,
  })

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-1 flex items-center gap-2">
          <Bag weight="duotone" className="size-7 text-primary" />
          <h1 className="text-2xl font-bold sm:text-3xl">Item Encyclopedia</h1>
        </div>
        <p className="mb-5 text-sm text-muted-foreground">
          {data ? `${filtered.length} of ${data.count} items` : "Loading…"}
        </p>
      </motion.div>

      <motion.div
        className="mb-4"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div className="relative">
          <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-border/50 bg-card/80 pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>
      </motion.div>

      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 14 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground text-sm">
          No items found for &ldquo;{search}&rdquo;
        </div>
      ) : (
        <div style={{ height: `${virtualizer.getTotalSize()}px`, position: "relative" }}>
          {virtualizer.getVirtualItems().map((row) => {
            const item = filtered[row.index]!
            const spriteUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.name}.png`
            return (
              <div
                key={row.key}
                data-index={row.index}
                ref={virtualizer.measureElement}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${row.start}px)`,
                }}
              >
                <Link
                  to="/item/$name"
                  params={{ name: item.name }}
                  className="mb-2 flex items-center gap-3 rounded-xl border border-border/40 bg-card/60 px-3 py-2 text-sm transition-all hover:border-primary/40 hover:bg-card"
                >
                  <ItemSprite name={item.name} spriteUrl={spriteUrl} />
                  <span className="font-medium">{formatPokemonName(item.name)}</span>
                  <span className="ml-auto text-xs text-muted-foreground">#{row.index + 1}</span>
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ItemSprite({ name, spriteUrl }: { name: string; spriteUrl: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div className="flex size-8 shrink-0 items-center justify-center rounded bg-muted/60">
        <Bag className="size-4 text-muted-foreground" />
      </div>
    )
  }

  return (
    <img
      src={spriteUrl}
      alt={name}
      className="size-8 shrink-0 object-contain"
      onError={() => setFailed(true)}
    />
  )
}
