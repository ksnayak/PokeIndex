import { motion } from "motion/react"

import { TypeBadge } from "@/components/shared/type-badge"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import type { Pokemon } from "@/schemas/pokemon"

type ClueColor = "correct" | "partial" | "wrong" | "higher" | "lower"

interface ClueCell {
  label: string
  value: string
  color: ClueColor
}

const GEN_RANGES: ReadonlyArray<readonly [number, number]> = [
  [1, 151],
  [152, 251],
  [252, 386],
  [387, 493],
  [494, 649],
  [650, 721],
  [722, 809],
  [810, 905],
  [906, 1025],
]

function getGeneration(id: number): number {
  const index = GEN_RANGES.findIndex(([min, max]) => id >= min && id <= max)
  return index === -1 ? 9 : index + 1
}

function getBst(pokemon: Pokemon): number {
  return pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0)
}

function getTypeName(pokemon: Pokemon, slot: number): string | null {
  const typeEntry = pokemon.types.find((t) => t.slot === slot)
  return typeEntry?.type.name ?? null
}

function computeTypeClue(
  guessType: string | null,
  targetType1: string | null,
  targetType2: string | null,
  slot: number,
): { value: string; color: ClueColor } {
  if (guessType === null) {
    const targetSlotType = slot === 1 ? targetType1 : targetType2
    if (targetSlotType === null) {
      return { value: "\u2014", color: "correct" }
    }
    return { value: "\u2014", color: "wrong" }
  }

  const targetSameSlot = slot === 1 ? targetType1 : targetType2
  const targetOtherSlot = slot === 1 ? targetType2 : targetType1

  if (guessType === targetSameSlot) {
    return { value: guessType, color: "correct" }
  }
  if (guessType === targetOtherSlot) {
    return { value: guessType, color: "partial" }
  }
  return { value: guessType, color: "wrong" }
}

function computeNumericClue(
  guessVal: number,
  targetVal: number,
  threshold: number,
  formatter: (v: number) => string,
): { value: string; color: ClueColor } {
  const diff = Math.abs(guessVal - targetVal)
  if (diff <= threshold) {
    return { value: formatter(guessVal), color: "correct" }
  }
  if (guessVal < targetVal) {
    return { value: formatter(guessVal), color: "higher" }
  }
  return { value: formatter(guessVal), color: "lower" }
}

function computeClues(guess: Pokemon, target: Pokemon): ReadonlyArray<ClueCell> {
  const guessType1 = getTypeName(guess, 1)
  const guessType2 = getTypeName(guess, 2)
  const targetType1 = getTypeName(target, 1)
  const targetType2 = getTypeName(target, 2)

  const type1Clue = computeTypeClue(guessType1, targetType1, targetType2, 1)
  const type2Clue = computeTypeClue(guessType2, targetType1, targetType2, 2)

  const genClue = computeNumericClue(
    getGeneration(guess.id),
    getGeneration(target.id),
    0,
    (v) => `Gen ${v}`,
  )

  const bstClue = computeNumericClue(getBst(guess), getBst(target), 20, (v) => String(v))

  const heightClue = computeNumericClue(
    guess.height,
    target.height,
    3,
    (v) => `${(v / 10).toFixed(1)}m`,
  )

  const weightClue = computeNumericClue(
    guess.weight,
    target.weight,
    50,
    (v) => `${(v / 10).toFixed(1)}kg`,
  )

  return [
    { label: "Type 1", ...type1Clue },
    { label: "Type 2", ...type2Clue },
    { label: "Gen", ...genClue },
    { label: "BST", ...bstClue },
    { label: "Height", ...heightClue },
    { label: "Weight", ...weightClue },
  ]
}

const colorStyles: Record<ClueColor, string> = {
  correct: "bg-green-500 text-white",
  partial: "bg-yellow-500 text-black",
  wrong: "bg-muted text-muted-foreground",
  higher: "bg-red-500/80 text-white",
  lower: "bg-blue-500/80 text-white",
}

const arrowMap: Record<string, string> = {
  higher: "\u2B06",
  lower: "\u2B07",
}

interface WordleClueRowProps {
  guess: Pokemon
  target: Pokemon
  index: number
}

export function WordleClueRow({ guess, target, index }: WordleClueRowProps) {
  const clues = computeClues(guess, target)
  const sprite =
    guess.sprites.other["official-artwork"].front_default ?? guess.sprites.front_default

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="grid grid-cols-7 gap-1.5"
    >
      <motion.div
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg p-1.5",
          "bg-card border border-border",
        )}
      >
        {sprite && (
          <img src={sprite} alt={guess.name} className="size-10 object-contain" />
        )}
        <span className="text-[10px] font-medium leading-tight text-center truncate w-full">
          {formatPokemonName(guess.name)}
        </span>
      </motion.div>

      {clues.map((clue, cellIndex) => {
        const isTypeCell = clue.label === "Type 1" || clue.label === "Type 2"
        const arrow = arrowMap[clue.color]

        return (
          <motion.div
            key={clue.label}
            initial={{ rotateY: 90, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: (cellIndex + 1) * 0.1 }}
            className={cn(
              "flex flex-col items-center justify-center rounded-lg p-1.5 min-h-[60px]",
              colorStyles[clue.color],
            )}
          >
            {isTypeCell && clue.value !== "\u2014" ? (
              <TypeBadge type={clue.value} size="sm" />
            ) : (
              <span className="text-sm font-bold">{clue.value}</span>
            )}
            {arrow && <span className="text-lg leading-none">{arrow}</span>}
          </motion.div>
        )
      })}
    </motion.div>
  )
}
