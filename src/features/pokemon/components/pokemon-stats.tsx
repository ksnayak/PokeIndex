import { motion } from "motion/react"

import type { PokemonStat } from "@/schemas/pokemon"

import { StatBar } from "./stat-bar"

interface PokemonStatsProps {
  stats: readonly PokemonStat[]
}

export function PokemonStats({ stats }: PokemonStatsProps) {
  const total = stats.reduce((sum, stat) => sum + stat.base_stat, 0)

  return (
    <motion.div
      className="flex flex-col gap-3"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {stats.map((stat, i) => (
        <StatBar
          key={stat.stat.name}
          name={stat.stat.name}
          value={stat.base_stat}
          index={i}
        />
      ))}
      <div className="mt-3 border-t-2 border-border pt-3">
        <div className="flex items-center gap-3">
          <span className="w-20 text-sm font-bold tracking-tight">Total</span>
          <span className="w-8 text-right text-base font-extrabold">
            {total}
          </span>
          <div className="flex-1 text-right text-xs font-medium text-muted-foreground">
            {total >= 500 ? "Excellent" : total >= 400 ? "Good" : "Average"}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
