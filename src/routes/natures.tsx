import { useMemo, useState } from "react"

import { Leaf, MagnifyingGlass } from "@phosphor-icons/react"
import { createFileRoute } from "@tanstack/react-router"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { NATURES, STAT_LABELS, suggestNatures, type StatKey } from "@/lib/natures"
import { cn } from "@/lib/utils"
import { formatPokemonName } from "@/lib/formatters"

export const Route = createFileRoute("/natures")({
  component: NaturesPage,
  errorComponent: RouteErrorFallback,
})

const INCREASED_STATS: readonly StatKey[] = [
  "attack", "defense", "special-attack", "special-defense", "speed",
]

const STAT_COLORS: Record<StatKey, string> = {
  "attack": "bg-orange-500/20 text-orange-600 dark:text-orange-400 border-orange-500/30",
  "defense": "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
  "special-attack": "bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
  "special-defense": "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30",
  "speed": "bg-yellow-500/20 text-yellow-600 dark:text-yellow-500 border-yellow-500/30",
}

const STAT_BG_SOFT: Record<StatKey, string> = {
  "attack": "bg-orange-500/10",
  "defense": "bg-blue-500/10",
  "special-attack": "bg-purple-500/10",
  "special-defense": "bg-green-500/10",
  "speed": "bg-yellow-500/10",
}

function NatureCell({
  name,
  increased,
  decreased,
  highlighted,
}: {
  name: string
  increased: StatKey | null
  decreased: StatKey | null
  highlighted: boolean
}) {
  const isNeutral = !increased && !decreased
  return (
    <motion.div
      className={cn(
        "rounded-lg border px-1.5 py-1 text-center text-[11px] font-medium transition-all cursor-default",
        isNeutral
          ? "border-border/30 bg-muted/30 text-muted-foreground"
          : increased
          ? cn("border", STAT_COLORS[increased])
          : "border-border/30 bg-muted/50",
        highlighted && "ring-2 ring-primary scale-105 shadow-lg shadow-primary/20",
      )}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <span className="capitalize leading-tight block">
        {formatPokemonName(name)}
      </span>
      {!isNeutral && (
        <div className="mt-0.5 flex justify-center gap-1">
          {increased && (
            <span className="text-[9px] text-emerald-500">
              +{STAT_LABELS[increased].split(" ").map(w => w[0]).join("")}
            </span>
          )}
          {decreased && (
            <span className="text-[9px] text-rose-500">
              -{STAT_LABELS[decreased].split(" ").map(w => w[0]).join("")}
            </span>
          )}
        </div>
      )}
    </motion.div>
  )
}

function NaturesPage() {
  const [search, setSearch] = useState("")
  const [suggestStats, setSuggestStats] = useState<Partial<Record<StatKey, number>>>({})

  const suggestedNatures = useMemo(() => {
    const keys = Object.keys(suggestStats) as StatKey[]
    if (keys.length < 2) return []
    const full = {
      attack: 50,
      defense: 50,
      "special-attack": 50,
      "special-defense": 50,
      speed: 50,
      ...suggestStats,
    }
    return suggestNatures(full)
  }, [suggestStats])

  const filteredNatures = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return null
    return NATURES.filter((n) => n.name.includes(q))
  }, [search])

  const highlightedNames = new Set([
    ...(filteredNatures?.map((n) => n.name) ?? []),
    ...suggestedNatures.map((n) => n.name),
  ])

  // Build the 5x5 grid: rows = increased stat, cols = decreased stat
  // [0] = neutral diagonal
  const gridRows = INCREASED_STATS.map((inc) =>
    INCREASED_STATS.map((dec) => {
      if (inc === dec) {
        // neutral nature for this row
        const idx = INCREASED_STATS.indexOf(inc)
        return NATURES.find((n) => !n.increased && !n.decreased) ?? NATURES[idx * 5]!
      }
      return NATURES.find((n) => n.increased === inc && n.decreased === dec)!
    })
  )

  // Neutral natures fill the diagonal — assign them in order
  const neutralNatures = NATURES.filter((n) => !n.increased && !n.decreased)
  let neutralIdx = 0
  const filledGrid = gridRows.map((row, ri) =>
    row.map((cell, ci) => {
      if (ri === ci) {
        return neutralNatures[neutralIdx++] ?? cell
      }
      return cell
    })
  )

  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-1 flex items-center gap-2">
          <Leaf weight="duotone" className="size-7 text-primary" />
          <h1 className="text-2xl font-bold sm:text-3xl">Nature Chart</h1>
        </div>
        <p className="mb-5 text-sm text-muted-foreground">
          25 natures — rows boost a stat, columns lower it
        </p>
      </motion.div>

      {/* Search */}
      <motion.div
        className="mb-5 flex flex-col gap-3 sm:flex-row"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <div className="relative flex-1">
          <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search nature name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-xl border border-border/50 bg-card/80 pl-9 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
          />
        </div>
      </motion.div>

      {/* Nature Suggest Tool */}
      <motion.div
        className="mb-6 rounded-2xl border bg-card p-4"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <h2 className="mb-3 text-sm font-semibold">Nature Suggester</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Enter approximate base stats to get suggested natures
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {INCREASED_STATS.map((stat) => (
            <div key={stat}>
              <label className="mb-1 block text-[10px] text-muted-foreground capitalize">
                {STAT_LABELS[stat]}
              </label>
              <input
                type="number"
                min={1}
                max={255}
                placeholder="–"
                value={suggestStats[stat] ?? ""}
                onChange={(e) =>
                  setSuggestStats((prev) => ({
                    ...prev,
                    [stat]: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                className="h-8 w-full rounded-lg border border-border/50 bg-muted/30 px-2 text-center text-sm outline-none focus:border-primary/50"
              />
            </div>
          ))}
        </div>
        {suggestedNatures.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground">Suggested:</span>
            {suggestedNatures.map((n) => (
              <span
                key={n.name}
                className="rounded-full bg-primary/15 px-3 py-0.5 text-xs font-medium text-primary capitalize"
              >
                {formatPokemonName(n.name)}
              </span>
            ))}
          </div>
        )}
      </motion.div>

      {/* Legend */}
      <motion.div
        className="mb-4 flex flex-wrap gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {INCREASED_STATS.map((stat) => (
          <span
            key={stat}
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
              STAT_COLORS[stat],
            )}
          >
            {STAT_LABELS[stat]}
          </span>
        ))}
        <span className="rounded-full border border-border/30 bg-muted/30 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          Neutral
        </span>
      </motion.div>

      {/* Grid */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="overflow-x-auto"
      >
        <div className="min-w-[520px]">
          {/* Column headers */}
          <div className="mb-1 grid grid-cols-[80px_repeat(5,1fr)] gap-1">
            <div className="text-[10px] text-muted-foreground text-right pr-2 pt-1">↑ boost</div>
            {INCREASED_STATS.map((stat) => (
              <div
                key={stat}
                className={cn(
                  "rounded-lg px-1 py-1 text-[10px] font-medium text-center",
                  STAT_BG_SOFT[stat],
                )}
              >
                {STAT_LABELS[stat]}
              </div>
            ))}
          </div>

          {/* Rows */}
          {filledGrid.map((row, ri) => (
            <div key={ri} className="mb-1 grid grid-cols-[80px_repeat(5,1fr)] gap-1">
              <div
                className={cn(
                  "rounded-lg px-2 py-1 text-[10px] font-medium flex items-center justify-end",
                  STAT_BG_SOFT[INCREASED_STATS[ri]!],
                )}
              >
                {STAT_LABELS[INCREASED_STATS[ri]!]}
              </div>
              {row.map((nature) => (
                <NatureCell
                  key={nature.name}
                  name={nature.name}
                  increased={nature.increased}
                  decreased={nature.decreased}
                  highlighted={highlightedNames.has(nature.name)}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground text-center">
          Columns = lowered stat (↓ decrease)
        </p>
      </motion.div>
    </div>
  )
}
