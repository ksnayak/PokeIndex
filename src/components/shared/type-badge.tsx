import { motion } from "motion/react"

import { TYPE_GRADIENTS, TYPE_TEXT_COLORS } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface TypeBadgeProps {
  type: string
  size?: "sm" | "md"
  className?: string
}

export function TypeBadge({ type, size = "sm", className }: TypeBadgeProps) {
  const gradient = TYPE_GRADIENTS[type] ?? "from-gray-400/90 to-gray-500/90"
  const textColor = TYPE_TEXT_COLORS[type] ?? "text-white"

  return (
    <motion.span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium capitalize",
        "bg-gradient-to-r backdrop-blur-sm shadow-sm border border-white/10 glow-primary",
        gradient,
        textColor,
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs",
        className,
      )}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {type}
    </motion.span>
  )
}
