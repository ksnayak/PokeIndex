import { useState } from "react"

import { Globe, CaretDown, CaretUp } from "@phosphor-icons/react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"

import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { GENERATION_RANGES } from "@/lib/constants"
import { formatPokemonId } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { usePokedexTrackerStore } from "@/store/pokedex-tracker"

export const Route = createFileRoute("/regions")({
  component: RegionsPage,
  errorComponent: RouteErrorFallback,
})

const REGION_THEMES: Record<number, { gradient: string; accent: string; banner: string }> = {
  1: { gradient: "from-red-500/80 via-orange-400/70 to-yellow-300/60", accent: "bg-red-500/20 text-red-500", banner: "🌋" },
  2: { gradient: "from-indigo-500/80 via-purple-400/70 to-pink-300/60", accent: "bg-indigo-500/20 text-indigo-400", banner: "🌙" },
  3: { gradient: "from-cyan-500/80 via-blue-400/70 to-teal-300/60", accent: "bg-cyan-500/20 text-cyan-400", banner: "🌊" },
  4: { gradient: "from-blue-600/80 via-slate-400/70 to-gray-300/60", accent: "bg-blue-600/20 text-blue-400", banner: "⛰️" },
  5: { gradient: "from-gray-700/80 via-neutral-500/70 to-stone-300/60", accent: "bg-gray-500/20 text-gray-300", banner: "🏙️" },
  6: { gradient: "from-pink-500/80 via-rose-400/70 to-orange-300/60", accent: "bg-pink-500/20 text-pink-400", banner: "🗼" },
  7: { gradient: "from-emerald-500/80 via-teal-400/70 to-lime-300/60", accent: "bg-emerald-500/20 text-emerald-400", banner: "🌺" },
  8: { gradient: "from-violet-600/80 via-purple-500/70 to-indigo-300/60", accent: "bg-violet-500/20 text-violet-400", banner: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  9: { gradient: "from-amber-500/80 via-orange-400/70 to-red-300/60", accent: "bg-amber-500/20 text-amber-400", banner: "🫒" },
}

// Iconic Pokemon per generation (first 3 IDs shown as preview)
const ICONIC_POKEMON: Record<number, number[]> = {
  1: [6, 25, 150],
  2: [249, 250, 248],
  3: [384, 383, 382],
  4: [487, 484, 483],
  5: [643, 644, 646],
  6: [716, 717, 718],
  7: [791, 792, 800],
  8: [888, 889, 890],
  9: [1007, 1008, 1000],
}

function RegionCard({ gen }: { gen: typeof GENERATION_RANGES[number] }) {
  const [expanded, setExpanded] = useState(false)
  const theme = REGION_THEMES[gen.id] ?? REGION_THEMES[1]!
  const { getCompletionForGen } = usePokedexTrackerStore()
  const { visited, total } = getCompletionForGen(gen.id)
  const pct = total === 0 ? 0 : Math.round((visited / total) * 100)

  const previewIds = ICONIC_POKEMON[gen.id] ?? [gen.start, gen.start + 1, gen.start + 2]
  const allIds = Array.from({ length: gen.end - gen.start + 1 }, (_, i) => gen.start + i)

  return (
    <motion.div
      className="overflow-hidden rounded-2xl border border-border/40 bg-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      layout
    >
      {/* Card Header */}
      <div
        className={cn(
          "relative flex min-h-[120px] items-end overflow-hidden bg-gradient-to-br p-4 pb-3",
          theme.gradient,
        )}
      >
        {/* Glassmorphism overlay */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15)_0%,transparent_70%)]" />

        {/* Iconic Pokemon preview */}
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 gap-0.5">
          {previewIds.map((id, i) => (
            <motion.img
              key={id}
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
              alt={`#${id}`}
              className="h-14 w-14 object-contain drop-shadow-lg"
              style={{ opacity: 1 - i * 0.2, transform: `translateY(${i * 4}px)` }}
            />
          ))}
        </div>

        {/* Info */}
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{theme.banner}</span>
            <div>
              <p className="text-xs font-medium text-white/70">Generation {gen.id}</p>
              <h3 className="text-lg font-bold text-white leading-tight">{gen.region}</h3>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1 w-28 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white/70 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[10px] font-medium text-white/80">
              {visited}/{total} ({pct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm text-muted-foreground transition-colors hover:bg-muted/30"
        aria-expanded={expanded}
      >
        <span className="font-medium text-foreground">{total} Pokémon</span>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-medium",
              theme.accent,
            )}
          >
            {gen.name}
          </span>
          {expanded ? <CaretUp className="size-4" /> : <CaretDown className="size-4" />}
        </div>
      </button>

      {/* Pokemon grid */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-6 gap-1.5 px-4 pb-4 sm:grid-cols-8">
              {allIds.map((id) => (
                <Link
                  key={id}
                  to="/pokemon/$id"
                  params={{ id: String(id) }}
                  title={formatPokemonId(id)}
                  className="group"
                >
                  <div className="relative overflow-hidden rounded-xl bg-muted/50 transition-colors group-hover:bg-muted">
                    <img
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                      alt={formatPokemonId(id)}
                      loading="lazy"
                      className="h-10 w-full object-contain"
                    />
                  </div>
                  <p className="mt-0.5 text-center text-[8px] text-muted-foreground tabular-nums">
                    {id}
                  </p>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function RegionsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="mb-1 flex items-center gap-2">
          <Globe weight="duotone" className="size-7 text-primary" />
          <h1 className="text-2xl font-bold sm:text-3xl">Region Explorer</h1>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          9 regions — {GENERATION_RANGES.reduce((s, g) => s + g.end - g.start + 1, 0)} Pokémon total
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GENERATION_RANGES.map((gen) => (
          <RegionCard key={gen.id} gen={gen} />
        ))}
      </div>
    </div>
  )
}
