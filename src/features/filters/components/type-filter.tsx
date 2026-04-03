import { motion } from "motion/react"
import { X } from "@phosphor-icons/react"

import { TYPE_COLORS, TYPE_TEXT_COLORS } from "@/lib/constants"
import { TYPES } from "@/lib/type-chart"
import { cn } from "@/lib/utils"

interface TypeFilterProps {
  selected: string[]
  onChange: (types: string[]) => void
}

export function TypeFilter({ selected, onChange }: TypeFilterProps) {
  function handleToggle(type: string) {
    const next = selected.includes(type)
      ? selected.filter((t) => t !== type)
      : [...selected, type]
    onChange(next)
  }

  function handleClear() {
    onChange([])
  }

  return (
    <div role="group" aria-label="Filter by type" className="flex flex-wrap items-center gap-1.5">
      {TYPES.map((type) => {
        const isSelected = selected.includes(type)
        return (
          <motion.button
            key={type}
            type="button"
            onClick={() => handleToggle(type)}
            aria-pressed={isSelected}
            aria-label={type}
            animate={{
              scale: isSelected ? 1.05 : 1,
              opacity: isSelected ? 1 : 0.5,
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium capitalize transition-shadow",
              TYPE_COLORS[type],
              TYPE_TEXT_COLORS[type],
              isSelected
                ? "ring-2 ring-white/30 shadow-sm"
                : "hover:opacity-75",
            )}
          >
            {type}
          </motion.button>
        )
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          className={cn(
            "text-muted-foreground hover:text-foreground",
            "ml-1 flex items-center gap-1 rounded-full px-2 py-1 text-xs transition-colors",
          )}
        >
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  )
}
