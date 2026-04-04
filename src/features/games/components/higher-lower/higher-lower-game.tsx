import { useState, useCallback, useEffect } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { motion, AnimatePresence } from "motion/react"
import { ArrowUp, ArrowDown } from "@phosphor-icons/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { Button } from "@/components/ui/button"
import { STAT_NAMES } from "@/lib/constants"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import { useGamePokemon } from "@/features/games/hooks/use-game-pokemon"
import { useGameSession } from "@/features/games/hooks/use-game-session"
import { GameShell } from "@/features/games/components/game-shell"
import { GameOverDialog } from "@/features/games/components/game-over-dialog"
import { AnswerFeedback } from "@/features/games/components/answer-feedback"

const HINTS = [
  "Two Pokémon are shown side by side with a random stat",
  "Guess which one has the higher base stat value",
  "Correct guesses keep your streak going — how far can you go?",
] as const

const STAT_KEYS = Object.keys(STAT_NAMES)

function pickRandomStat(): string {
  return STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)]
}

function getStatValue(
  stats: ReadonlyArray<{ base_stat: number; stat: { name: string } }>,
  statName: string,
): number {
  return stats.find((s) => s.stat.name === statName)?.base_stat ?? 0
}

function getStatColor(value: number): string {
  if (value >= 100) return "bg-green-500"
  if (value >= 50) return "bg-yellow-500"
  return "bg-red-500"
}

interface PokemonCardProps {
  id: number
  statName: string
  showStat: boolean
  side: "left" | "right"
}

function PokemonCard({ id, statName, showStat, side }: PokemonCardProps) {
  const { data: pokemon, isPending } = useQuery(pokemonDetailQueryOptions(id))

  if (isPending || !pokemon) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl border bg-card/60">
        <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  const artwork = pokemon.sprites.other["official-artwork"].front_default
  const statValue = getStatValue(pokemon.stats, statName)
  const widthPercent = (statValue / 255) * 100

  return (
    <motion.div
      key={`${id}-${side}`}
      initial={{ opacity: 0, x: side === "left" ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className="flex w-full flex-col items-center gap-3 rounded-2xl border bg-card/80 p-4 backdrop-blur-sm"
    >
      {artwork && (
        <motion.img
          src={artwork}
          alt={pokemon.name}
          className="size-24 object-contain drop-shadow-lg sm:size-32"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        />
      )}
      <p className="text-sm font-bold capitalize">{formatPokemonName(pokemon.name)}</p>
      <div className="w-full space-y-1">
        <p className="text-center text-xs font-medium text-muted-foreground">
          {STAT_NAMES[statName]}
        </p>
        {showStat ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-1"
          >
            <p className="text-center text-lg font-bold">{statValue}</p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", getStatColor(statValue))}
                initial={{ width: 0 }}
                animate={{ width: `${widthPercent}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
              />
            </div>
          </motion.div>
        ) : (
          <p className="text-center text-3xl font-bold text-muted-foreground">?</p>
        )}
      </div>
    </motion.div>
  )
}

export function HigherLowerGame() {
  const navigate = useNavigate()
  const { isReady, getRandomIds } = useGamePokemon()
  const session = useGameSession("higher-lower")

  const [leftId, setLeftId] = useState<number | null>(null)
  const [rightId, setRightId] = useState<number | null>(null)
  const [currentStat, setCurrentStat] = useState(pickRandomStat)
  const [revealed, setRevealed] = useState(false)
  const [usedIds, setUsedIds] = useState<ReadonlySet<number>>(new Set())

  const { data: leftPokemon } = useQuery({
    ...pokemonDetailQueryOptions(leftId ?? 0),
    enabled: leftId !== null,
  })
  const { data: rightPokemon } = useQuery({
    ...pokemonDetailQueryOptions(rightId ?? 0),
    enabled: rightId !== null,
  })

  const initGame = useCallback(() => {
    if (!isReady) return
    const ids = getRandomIds(2)
    setLeftId(ids[0])
    setRightId(ids[1])
    setCurrentStat(pickRandomStat())
    setRevealed(false)
    setUsedIds(new Set(ids))
  }, [isReady, getRandomIds])

  useEffect(() => {
    if (isReady && leftId === null) {
      initGame()
    }
  }, [isReady, leftId, initGame])

  const handleAnswer = useCallback(
    (guess: "higher" | "lower") => {
      if (!leftPokemon || !rightPokemon || revealed) return

      const leftVal = getStatValue(leftPokemon.stats, currentStat)
      const rightVal = getStatValue(rightPokemon.stats, currentStat)

      const isCorrect =
        guess === "higher" ? rightVal >= leftVal : rightVal <= leftVal

      setRevealed(true)
      session.submitAnswer(isCorrect)

      if (isCorrect) {
        setTimeout(() => {
          const nextIds = getRandomIds(1, new Set([...usedIds, rightId!]))
          const newRightId = nextIds[0] ?? getRandomIds(1)[0]
          setLeftId(rightId)
          setRightId(newRightId)
          setCurrentStat(pickRandomStat())
          setRevealed(false)
          setUsedIds((prev) => new Set([...prev, newRightId]))
          session.nextRound()
        }, 1500)
      } else {
        setTimeout(() => {
          session.endGame()
        }, 1500)
      }
    },
    [leftPokemon, rightPokemon, revealed, currentStat, session, getRandomIds, usedIds, rightId],
  )

  const handleRestart = useCallback(() => {
    session.restart()
    setLeftId(null)
    setRightId(null)
    setUsedIds(new Set())
    setTimeout(initGame, 0)
  }, [session, initGame])

  if (!isReady) {
    return (
      <GameShell title="Higher or Lower" score={0} streak={0} hints={HINTS}>
        <div className="flex h-64 items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </GameShell>
    )
  }

  return (
    <GameShell title="Higher or Lower" score={session.score} streak={session.streak} hints={HINTS}>
      {session.isGameOver ? (
        <GameOverDialog
          score={session.score}
          bestStreak={session.bestStreak}
          round={session.round}
          onPlayAgain={handleRestart}
          onBackToHub={() => navigate({ to: "/games" })}
        />
      ) : (
        <div className="space-y-6">
          <motion.p
            key={currentStat}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-sm font-medium text-muted-foreground"
          >
            Comparing: <span className="font-bold text-foreground">{STAT_NAMES[currentStat]}</span>
          </motion.p>

          <div className="grid grid-cols-2 gap-4">
            {leftId && (
              <PokemonCard id={leftId} statName={currentStat} showStat side="left" />
            )}
            {rightId && (
              <PokemonCard id={rightId} statName={currentStat} showStat={revealed} side="right" />
            )}
          </div>

          <div className="flex justify-center">
            <AnswerFeedback isCorrect={session.lastAnswerCorrect} />
          </div>

          <AnimatePresence>
            {!revealed && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex justify-center gap-4"
              >
                <Button
                  size="lg"
                  onClick={() => handleAnswer("higher")}
                  className="gap-2 bg-green-600 hover:bg-green-700"
                >
                  <ArrowUp weight="bold" className="size-5" />
                  Higher
                </Button>
                <Button
                  size="lg"
                  onClick={() => handleAnswer("lower")}
                  className="gap-2 bg-red-600 hover:bg-red-700"
                >
                  <ArrowDown weight="bold" className="size-5" />
                  Lower
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </GameShell>
  )
}
