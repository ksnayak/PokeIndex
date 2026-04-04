import { motion } from "motion/react"
import { useQuery } from "@tanstack/react-query"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface MemoryCardProps {
  pokemonId: number
  isFlipped: boolean
  isMatched: boolean
  onClick: () => void
  disabled: boolean
  index: number
}

export function MemoryCard({
  pokemonId,
  isFlipped,
  isMatched,
  onClick,
  disabled,
  index,
}: MemoryCardProps) {
  const { data: pokemon } = useQuery(pokemonDetailQueryOptions(pokemonId))

  const spriteUrl =
    pokemon?.sprites.other?.["official-artwork"].front_default ??
    pokemon?.sprites.front_default ??
    ""
  const name = pokemon?.name ?? ""

  const isRevealed = isFlipped || isMatched

  return (
    <motion.div
      initial={{ rotateY: 180, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      transition={{ delay: index * 0.03, type: "spring", stiffness: 200, damping: 20 }}
      className="aspect-square [perspective:600px]"
    >
      <motion.button
        className={cn(
          "relative size-full cursor-pointer rounded-xl",
          "[transform-style:preserve-3d]",
          disabled && !isRevealed && "cursor-default",
        )}
        animate={{
          rotateY: isRevealed ? 180 : 0,
          scale: isMatched ? [1, 1.1, 1] : 1,
        }}
        transition={{
          rotateY: { type: "spring", stiffness: 300, damping: 25 },
          scale: { duration: 0.3 },
        }}
        onClick={onClick}
        disabled={disabled || isRevealed}
        aria-label={isRevealed ? formatPokemonName(name) : "Hidden card"}
      >
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center rounded-xl",
            "border bg-card [backface-visibility:hidden]",
            !disabled && !isRevealed
              ? "border-border/50 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5"
              : "border-border/50",
            "transition-shadow duration-200",
          )}
        >
          <svg viewBox="0 0 64 64" className="size-8 text-muted-foreground/40" fill="none">
            <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="3" />
            <line x1="2" y1="32" x2="62" y2="32" stroke="currentColor" strokeWidth="3" />
            <circle
              cx="32"
              cy="32"
              r="8"
              stroke="currentColor"
              strokeWidth="3"
              fill="currentColor"
              opacity="0.2"
            />
          </svg>
        </div>

        <div
          className={cn(
            "absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl",
            "border bg-card/80 backdrop-blur-sm [backface-visibility:hidden] [transform:rotateY(180deg)]",
            isMatched ? "border-green-500/50 opacity-80" : "border-border/50",
          )}
        >
          {spriteUrl && (
            <img
              src={spriteUrl}
              alt={name}
              className="size-3/5 object-contain drop-shadow-md"
              draggable={false}
            />
          )}
          <span className="truncate px-1 text-[10px] font-medium text-muted-foreground sm:text-xs">
            {formatPokemonName(name)}
          </span>
        </div>
      </motion.button>
    </motion.div>
  )
}
