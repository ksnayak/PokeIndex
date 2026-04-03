import { motion } from "motion/react"

import { TYPE_COLORS, TYPE_TEXT_COLORS } from "@/lib/constants"
import { TYPES, getDefensiveMultipliers } from "@/lib/type-chart"
import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

interface PokemonTypeData {
  types: readonly string[]
}

interface CoverageGridProps {
  members: readonly PokemonTypeData[]
}

type CoverageStatus = "covered" | "partial" | "gap" | "neutral"

function getCoverageStatus(
  weakCount: number,
  resistCount: number,
  immuneCount: number,
): CoverageStatus {
  if (immuneCount > 0 || resistCount >= 2) return "covered"
  if (resistCount > 0) return "partial"
  if (weakCount >= 2) return "gap"
  return "neutral"
}

const STATUS_STYLES: Record<CoverageStatus, string> = {
  covered: "ring-2 ring-green-500/60 bg-green-500/20",
  partial: "ring-2 ring-yellow-500/60 bg-yellow-500/20",
  gap: "ring-2 ring-red-500/60 bg-red-500/20",
  neutral: "",
}

export function CoverageGrid({ members }: CoverageGridProps) {
  if (members.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Add Pokemon to your team to see type coverage analysis.
      </p>
    )
  }

  const typeAnalysis = TYPES.map((type) => {
    let weakCount = 0
    let resistCount = 0
    let immuneCount = 0

    for (const member of members) {
      const multipliers = getDefensiveMultipliers(member.types)
      const m = multipliers[type]
      if (m >= 2) weakCount += 1
      else if (m === 0) immuneCount += 1
      else if (m <= 0.5) resistCount += 1
    }

    const status = getCoverageStatus(weakCount, resistCount, immuneCount)
    return { type, weakCount, resistCount, immuneCount, status }
  })

  return (
    <motion.div
      className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {typeAnalysis.map(({ type, weakCount, status }) => {
        const bgColor = TYPE_COLORS[type] ?? "bg-gray-400"
        const textColor = TYPE_TEXT_COLORS[type] ?? "text-white"

        return (
          <motion.div
            key={type}
            variants={staggerItem}
            className={cn(
              "flex flex-col items-center gap-1 rounded-lg p-2",
              STATUS_STYLES[status],
            )}
          >
            <span
              className={cn(
                "inline-flex w-full items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize",
                bgColor,
                textColor,
              )}
            >
              {type}
            </span>
            {weakCount > 0 && (
              <span className="text-[10px] text-red-500 font-medium">
                {weakCount} weak
              </span>
            )}
          </motion.div>
        )
      })}
    </motion.div>
  )
}
