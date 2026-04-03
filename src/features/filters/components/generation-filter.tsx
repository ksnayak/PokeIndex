import { motion } from "motion/react"

import { cn } from "@/lib/utils"

interface GenerationFilterProps {
  value: number | undefined
  onChange: (gen: number | undefined) => void
}

const GENERATIONS = [
  { id: 1, label: "Gen I (Kanto)" },
  { id: 2, label: "Gen II (Johto)" },
  { id: 3, label: "Gen III (Hoenn)" },
  { id: 4, label: "Gen IV (Sinnoh)" },
  { id: 5, label: "Gen V (Unova)" },
  { id: 6, label: "Gen VI (Kalos)" },
  { id: 7, label: "Gen VII (Alola)" },
  { id: 8, label: "Gen VIII (Galar)" },
  { id: 9, label: "Gen IX (Paldea)" },
] as const

export function GenerationFilter({ value, onChange }: GenerationFilterProps) {
  return (
    <motion.select
      value={value ?? ""}
      onChange={(e) => {
        const raw = e.target.value
        onChange(raw ? Number(raw) : undefined)
      }}
      aria-label="Filter by generation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "bg-card/80 backdrop-blur-sm",
        "border-input ring-offset-background",
        "focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "h-10 rounded-lg border px-3 text-sm",
        "w-full sm:w-52",
      )}
    >
      <option value="">All Generations</option>
      {GENERATIONS.map((gen) => (
        <option key={gen.id} value={gen.id}>
          {gen.label}
        </option>
      ))}
    </motion.select>
  )
}
