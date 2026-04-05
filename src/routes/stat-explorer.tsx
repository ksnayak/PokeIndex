import { useMemo, useState } from "react"

import { ChartBar } from "@phosphor-icons/react"
import { createFileRoute } from "@tanstack/react-router"
import { useQueries } from "@tanstack/react-query"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { pokemonDetailQueryOptions } from "@/api/query-options"
import { GENERATION_RANGES, STAT_NAMES } from "@/lib/constants"
import type { Pokemon } from "@/schemas/pokemon"

export const Route = createFileRoute("/stat-explorer")({
  component: StatExplorerPage,
  errorComponent: RouteErrorFallback,
})

const STAT_KEYS = ["hp", "attack", "defense", "special-attack", "special-defense", "speed"] as const

const STAT_COLORS: Record<string, string> = {
  hp: "#ef4444",
  attack: "#f97316",
  defense: "#eab308",
  "special-attack": "#8b5cf6",
  "special-defense": "#06b6d4",
  speed: "#22c55e",
}

interface HistBin {
  range: string
  count: number
  lo: number
  hi: number
}

function computeHistogram(pokemon: Pokemon[], statKey: string): HistBin[] {
  const BIN_SIZE = 50
  const bins: HistBin[] = []
  for (let lo = 0; lo < 260; lo += BIN_SIZE) {
    const hi = lo + BIN_SIZE - 1
    bins.push({ range: `${lo}–${hi}`, lo, hi, count: 0 })
  }
  for (const p of pokemon) {
    const stat = p.stats.find((s) => s.stat.name === statKey)
    const val = stat?.base_stat ?? 0
    const bin = bins.find((b) => val >= b.lo && val <= b.hi)
    if (bin) bin.count++
  }
  return bins.filter((b) => b.count > 0 || b.lo < 200)
}

function computeBstHistogram(pokemon: Pokemon[]): HistBin[] {
  const BIN_SIZE = 75
  const bins: HistBin[] = []
  for (let lo = 0; lo < 780; lo += BIN_SIZE) {
    const hi = lo + BIN_SIZE - 1
    bins.push({ range: `${lo}–${hi}`, lo, hi, count: 0 })
  }
  for (const p of pokemon) {
    const bst = p.stats.reduce((sum, s) => sum + s.base_stat, 0)
    const bin = bins.find((b) => bst >= b.lo && bst <= b.hi)
    if (bin) bin.count++
  }
  return bins.filter((b) => b.count > 0 || b.lo < 700)
}

interface StatChartProps {
  label: string
  data: HistBin[]
  color: string
}

function StatChart({ label, data, color }: StatChartProps) {
  return (
    <div className="rounded-xl border border-border/40 bg-card/60 p-4">
      <p className="mb-3 text-sm font-semibold">{label}</p>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} margin={{ top: 0, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.4)" vertical={false} />
          <XAxis
            dataKey="range"
            tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(val) => [val ?? 0, "Pokémon"]}
          />
          <Bar dataKey="count" radius={[3, 3, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={color} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function StatExplorerPage() {
  const [genId, setGenId] = useState(1)

  const gen = GENERATION_RANGES.find((g) => g.id === genId)!
  const ids = useMemo(
    () => Array.from({ length: gen.end - gen.start + 1 }, (_, i) => gen.start + i),
    [gen],
  )

  const results = useQueries({
    queries: ids.map((id) => pokemonDetailQueryOptions(id)),
  })

  const loaded = useMemo(
    () => results.filter((r) => r.data != null).map((r) => r.data!),
    [results],
  )

  const progress = Math.round((loaded.length / ids.length) * 100)
  const isReady = loaded.length === ids.length

  const avgBst = useMemo(() => {
    if (!loaded.length) return 0
    const total = loaded.reduce((sum, p) => sum + p.stats.reduce((s, st) => s + st.base_stat, 0), 0)
    return Math.round(total / loaded.length)
  }, [loaded])

  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-6"
      >
        <div className="mb-1 flex items-center gap-2">
          <ChartBar weight="duotone" className="size-7 text-primary" />
          <h1 className="text-2xl font-bold sm:text-3xl">Stat Explorer</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Base stat distributions across generations
        </p>
      </motion.div>

      {/* Generation selector */}
      <div className="mb-6 flex flex-wrap gap-2">
        {GENERATION_RANGES.map((g) => (
          <button
            key={g.id}
            onClick={() => setGenId(g.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              genId === g.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border/50 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Gen {g.id}
            <span className="ml-1 opacity-70">{g.region}</span>
          </button>
        ))}
      </div>

      {/* Progress bar */}
      {!isReady && (
        <div className="mb-6">
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Loading {gen.region} Pokémon…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-primary"
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeOut" }}
            />
          </div>
        </div>
      )}

      {/* Summary row */}
      {loaded.length > 0 && (
        <div className="mb-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border/40 bg-card/60 p-3 text-center">
            <p className="text-xs text-muted-foreground">Loaded</p>
            <p className="text-xl font-bold">{loaded.length}</p>
          </div>
          <div className="rounded-xl border border-border/40 bg-card/60 p-3 text-center">
            <p className="text-xs text-muted-foreground">Avg BST</p>
            <p className="text-xl font-bold">{avgBst}</p>
          </div>
          <div className="rounded-xl border border-border/40 bg-card/60 p-3 text-center">
            <p className="text-xs text-muted-foreground">Region</p>
            <p className="text-xl font-bold">{gen.region}</p>
          </div>
          <div className="rounded-xl border border-border/40 bg-card/60 p-3 text-center sm:block hidden">
            <p className="text-xs text-muted-foreground">Gen</p>
            <p className="text-xl font-bold">{genId}</p>
          </div>
        </div>
      )}

      {loaded.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* BST chart */}
          <div className="mb-4">
            <StatChart
              label="Base Stat Total (BST)"
              data={computeBstHistogram(loaded)}
              color="#6366f1"
            />
          </div>

          {/* Individual stat charts */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STAT_KEYS.map((key) => (
              <StatChart
                key={key}
                label={STAT_NAMES[key] ?? key}
                data={computeHistogram(loaded, key)}
                color={STAT_COLORS[key] ?? "#888"}
              />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
