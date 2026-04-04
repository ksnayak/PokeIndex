import { useMemo, useState } from "react"

import { MagnifyingGlass, Lightning } from "@phosphor-icons/react"
import { Link, createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useWindowVirtualizer } from "@tanstack/react-virtual"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { moveListQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"

export const Route = createFileRoute("/movedex")({
  component: MovedexPage,
  errorComponent: RouteErrorFallback,
})

function MovedexPage() {
  const [search, setSearch] = useState("")
  const { data, isPending } = useQuery(moveListQueryOptions(1000))

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const all = data?.results ?? []
    if (!q) return all
    return all.filter((m) => m.name.includes(q) || formatPokemonName(m.name).toLowerCase().includes(q))
  }, [data, search])

  const virtualizer = useWindowVirtualizer({
    count: filtered.length,
    estimateSize: () => 52,
    overscan: 10,
  })

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-1 flex items-center gap-2">
          <Lightning weight="duotone" className="size-7 text-primary" />
          <h1 className="text-2xl font-bold sm:text-3xl">Move Browser</h1>
        </div>
        <p className="mb-5 text-sm text-muted-foreground">
          {data ? `${filtered.length} of ${data.count} moves` : "Loading…"}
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
            placeholder="Search moves…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-border/50 bg-card/80 pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>
      </motion.div>

      {isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground text-sm">
          No moves found for &ldquo;{search}&rdquo;
        </div>
      ) : (
        <div
          style={{ height: `${virtualizer.getTotalSize()}px`, position: "relative" }}
        >
          {virtualizer.getVirtualItems().map((row) => {
            const move = filtered[row.index]!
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
                  to="/moves/$name"
                  params={{ name: move.name }}
                  className="mb-2 flex items-center justify-between rounded-xl border border-border/40 bg-card/60 px-4 py-3 text-sm transition-all hover:border-primary/40 hover:bg-card"
                >
                  <span className="font-medium">{formatPokemonName(move.name)}</span>
                  <span className="text-xs text-muted-foreground">#{row.index + 1}</span>
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
