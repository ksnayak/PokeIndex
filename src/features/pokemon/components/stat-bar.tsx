import { motion } from "motion/react"

import { formatStatName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface StatBarProps {
  name: string
  value: number
  index?: number
}

function getStatColor(value: number): string {
  if (value >= 100) return "bg-green-500"
  if (value >= 50) return "bg-yellow-500"
  return "bg-red-500"
}

function getStatGlow(value: number): string {
  if (value >= 100) return "0 0 8px rgba(34,197,94,0.4)"
  if (value >= 50) return "0 0 8px rgba(234,179,8,0.4)"
  return "0 0 8px rgba(239,68,68,0.4)"
}

export function StatBar({ name, value, index = 0 }: StatBarProps) {
  const widthPercent = (value / 255) * 100

  return (
    <div className="flex items-center gap-3">
      <span className="w-20 text-sm font-semibold tracking-tight text-muted-foreground">
        {formatStatName(name)}
      </span>
      <span className="w-8 text-right text-sm font-semibold">{value}</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={cn("h-full rounded-full", getStatColor(value))}
          style={{ boxShadow: getStatGlow(value) }}
          initial={{ width: 0 }}
          animate={{ width: `${widthPercent}%` }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 20,
            delay: index * 0.08,
          }}
        />
      </div>
    </div>
  )
}
