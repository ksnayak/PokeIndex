import { motion } from "motion/react"

import { TypeBadge } from "@/components/shared/type-badge"
import { useTypeEffectiveness } from "@/features/type-effectiveness/hooks/use-type-effectiveness"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

interface TypeMatchupGridProps {
  types: readonly string[]
}

function MultiplierLabel({ value }: { value: number }) {
  const label =
    value === 0
      ? "0x"
      : value === 0.25
        ? "0.25x"
        : value === 0.5
          ? "0.5x"
          : value === 2
            ? "2x"
            : value === 4
              ? "4x"
              : `${value}x`

  return (
    <span className="text-[10px] text-muted-foreground">{label}</span>
  )
}

function MatchupSection({
  title,
  types,
  multipliers,
}: {
  title: string
  types: readonly string[]
  multipliers: Record<string, number>
}) {
  if (types.length === 0) return null

  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-muted-foreground">
        {title}
      </h3>
      <motion.div
        className="flex flex-wrap gap-2"
        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.03 } } }}
        initial="hidden"
        animate="visible"
      >
        {types.map((type) => (
          <motion.div key={type} className="flex flex-col items-center gap-0.5" variants={staggerItem}>
            <TypeBadge type={type} size="md" />
            <MultiplierLabel value={multipliers[type]} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export function TypeMatchupGrid({ types }: TypeMatchupGridProps) {
  const { weakTo, resistantTo, immuneTo, multipliers } =
    useTypeEffectiveness(types)

  if (weakTo.length === 0 && resistantTo.length === 0 && immuneTo.length === 0) {
    return null
  }

  return (
    <motion.div
      className="space-y-4"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={staggerItem}>
        <MatchupSection
          title="Weak to"
          types={weakTo}
          multipliers={multipliers}
        />
      </motion.div>
      <motion.div variants={staggerItem}>
        <MatchupSection
          title="Resistant to"
          types={resistantTo}
          multipliers={multipliers}
        />
      </motion.div>
      <motion.div variants={staggerItem}>
        <MatchupSection
          title="Immune to"
          types={immuneTo}
          multipliers={multipliers}
        />
      </motion.div>
    </motion.div>
  )
}
