import { motion } from "motion/react"
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts"

import { STAT_NAMES } from "@/lib/constants"
import { formatPokemonName } from "@/lib/formatters"
import type { Pokemon } from "@/schemas/pokemon"

interface StatRadarChartProps {
  pokemon1: Pokemon
  pokemon2: Pokemon
}

interface RadarDataPoint {
  stat: string
  value1: number
  value2: number
}

function buildRadarData(pokemon1: Pokemon, pokemon2: Pokemon): RadarDataPoint[] {
  return Object.keys(STAT_NAMES).map((statKey) => {
    const stat1 = pokemon1.stats.find((s) => s.stat.name === statKey)
    const stat2 = pokemon2.stats.find((s) => s.stat.name === statKey)
    return {
      stat: STAT_NAMES[statKey] ?? statKey,
      value1: stat1?.base_stat ?? 0,
      value2: stat2?.base_stat ?? 0,
    }
  })
}

export function StatRadarChart({ pokemon1, pokemon2 }: StatRadarChartProps) {
  const data = buildRadarData(pokemon1, pokemon2)

  return (
    <motion.div
      className="space-y-3"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <h3 className="text-center text-lg font-semibold">Stat Comparison</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="stat" className="text-xs" />
          <PolarRadiusAxis domain={[0, 255]} tick={false} axisLine={false} />
          <Radar
            name={formatPokemonName(pokemon1.name)}
            dataKey="value1"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.3}
          />
          <Radar
            name={formatPokemonName(pokemon2.name)}
            dataKey="value2"
            stroke="#ef4444"
            fill="#ef4444"
            fillOpacity={0.3}
          />
          <Legend />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
