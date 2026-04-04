import { useCallback, useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { motion, AnimatePresence } from "motion/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { TypeBadge } from "@/components/shared/type-badge"
import { Button } from "@/components/ui/button"
import { AnswerFeedback } from "@/features/games/components/answer-feedback"
import { GameOverDialog } from "@/features/games/components/game-over-dialog"
import { GameShell } from "@/features/games/components/game-shell"
import { useGamePokemon } from "@/features/games/hooks/use-game-pokemon"
import { useGameSession } from "@/features/games/hooks/use-game-session"
import { formatPokemonName } from "@/lib/formatters"
import { TYPES, getDefensiveMultipliers } from "@/lib/type-chart"
import { cn } from "@/lib/utils"

const HINTS = [
  "A random attacking type is shown against a defending Pokémon",
  "Choose: Super Effective, Not Very Effective, Normal, or No Effect",
  "10 rounds per game — test your type chart knowledge!",
] as const

const TOTAL_ROUNDS = 10
const ADVANCE_DELAY = 1500

interface EffectivenessOption {
  label: string
  match: (multiplier: number) => boolean
}

const EFFECTIVENESS_OPTIONS: readonly EffectivenessOption[] = [
  { label: "Super Effective (2x+)", match: (m) => m >= 2 },
  { label: "Normal (1x)", match: (m) => m === 1 },
  { label: "Not Very (0.5x-)", match: (m) => m > 0 && m < 1 },
  { label: "No Effect (0x)", match: (m) => m === 0 },
] as const

function getCorrectLabel(multiplier: number): string {
  const option = EFFECTIVENESS_OPTIONS.find((opt) => opt.match(multiplier))
  return option?.label ?? "Normal (1x)"
}

function formatMultiplier(multiplier: number): string {
  if (multiplier === 0) return "0x"
  if (Number.isInteger(multiplier)) return `${multiplier}x`
  return `${multiplier}x`
}

interface RoundState {
  attackingType: string
  defenderId: number
}

export function TypeQuizGame() {
  const navigate = useNavigate()
  const { isReady, getRandomIds } = useGamePokemon()
  const session = useGameSession("type-quiz")

  const [roundState, setRoundState] = useState<RoundState | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [answered, setAnswered] = useState(false)
  const [usedPairs, setUsedPairs] = useState<Set<string>>(new Set())

  const generateRound = useCallback(() => {
    if (!isReady) return

    const ids = getRandomIds(1)
    if (ids.length === 0) return

    const defenderId = ids[0]
    const attackingType = TYPES[Math.floor(Math.random() * TYPES.length)]
    const pairKey = `${attackingType}-${defenderId}`

    if (usedPairs.has(pairKey)) {
      generateRound()
      return
    }

    setRoundState({ attackingType, defenderId })
    setSelectedAnswer(null)
    setAnswered(false)
    setUsedPairs((prev) => new Set([...prev, pairKey]))
  }, [isReady, getRandomIds, usedPairs])

  useEffect(() => {
    if (isReady && !roundState && !session.isGameOver) {
      generateRound()
    }
  }, [isReady, roundState, session.isGameOver, generateRound])

  const { data: pokemon, isPending: isLoadingPokemon } = useQuery({
    ...pokemonDetailQueryOptions(roundState?.defenderId ?? 1),
    enabled: roundState !== null,
  })

  const defenderTypes = useMemo(
    () => pokemon?.types.map((t) => t.type.name) ?? [],
    [pokemon],
  )

  const multiplier = useMemo(() => {
    if (!roundState || defenderTypes.length === 0) return 1
    const multipliers = getDefensiveMultipliers(defenderTypes)
    return multipliers[roundState.attackingType] ?? 1
  }, [roundState, defenderTypes])

  const correctLabel = useMemo(() => getCorrectLabel(multiplier), [multiplier])

  const artworkUrl = useMemo(
    () => pokemon?.sprites.other["official-artwork"].front_default ?? "",
    [pokemon],
  )

  const handleAnswer = useCallback(
    (label: string) => {
      if (answered) return

      setSelectedAnswer(label)
      setAnswered(true)

      const isCorrect = label === correctLabel
      session.submitAnswer(isCorrect)

      setTimeout(() => {
        if (session.round >= TOTAL_ROUNDS) {
          session.endGame()
        } else {
          session.nextRound()
          setRoundState(null)
        }
      }, ADVANCE_DELAY)
    },
    [answered, correctLabel, session],
  )

  const handlePlayAgain = useCallback(() => {
    session.restart()
    setRoundState(null)
    setUsedPairs(new Set())
  }, [session])

  const handleBackToHub = useCallback(() => {
    navigate({ to: "/games" })
  }, [navigate])

  if (!isReady) {
    return (
      <GameShell title="Type Matchup Quiz" score={0} streak={0} hints={HINTS}>
        <div className="flex flex-col items-center gap-4 py-16">
          <div className="h-48 w-48 animate-pulse rounded-2xl bg-muted" />
          <p className="text-sm text-muted-foreground">Loading Pokemon data...</p>
        </div>
      </GameShell>
    )
  }

  if (session.isGameOver) {
    return (
      <GameShell title="Type Matchup Quiz" score={session.score} streak={session.streak} hints={HINTS}>
        <GameOverDialog
          score={session.score}
          bestStreak={session.bestStreak}
          round={session.round}
          onPlayAgain={handlePlayAgain}
          onBackToHub={handleBackToHub}
        />
      </GameShell>
    )
  }

  return (
    <GameShell title="Type Matchup Quiz" score={session.score} streak={session.streak} hints={HINTS}>
      <div className="flex flex-col items-center gap-6">
        <p className="text-sm text-muted-foreground">
          Round {session.round} / {TOTAL_ROUNDS}
        </p>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${roundState?.attackingType}-${roundState?.defenderId}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex w-full flex-col items-center gap-6"
          >
            <div className="flex flex-col items-center gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Attacking Type
              </p>
              {roundState && (
                <TypeBadge type={roundState.attackingType} size="md" className="text-base px-5 py-1.5" />
              )}
            </div>

            <motion.div
              className="text-2xl font-bold text-muted-foreground/40"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              VS
            </motion.div>

            <div className="flex flex-col items-center gap-3">
              <div className="relative flex h-48 w-48 items-center justify-center">
                {isLoadingPokemon || !artworkUrl ? (
                  <div className="h-40 w-40 animate-pulse rounded-full bg-muted" />
                ) : (
                  <motion.img
                    src={artworkUrl}
                    alt={pokemon?.name ?? "Pokemon"}
                    className="h-40 w-40 object-contain drop-shadow-lg"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                )}
              </div>

              {pokemon && (
                <div className="flex flex-col items-center gap-1.5">
                  <p className="text-lg font-bold">{formatPokemonName(pokemon.name)}</p>
                  <div className="flex gap-1.5">
                    {defenderTypes.map((type) => (
                      <TypeBadge key={type} type={type} size="sm" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex min-h-[64px] items-center justify-center">
          <AnswerFeedback isCorrect={session.lastAnswerCorrect} />
        </div>

        {answered && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-medium"
          >
            Actual multiplier:{" "}
            <span className="font-bold text-primary">{formatMultiplier(multiplier)}</span>
          </motion.p>
        )}

        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          {EFFECTIVENESS_OPTIONS.map((option) => {
            const isCorrect = option.label === correctLabel
            const isSelected = option.label === selectedAnswer

            return (
              <motion.div
                key={option.label}
                whileHover={!answered ? { scale: 1.03 } : undefined}
                whileTap={!answered ? { scale: 0.97 } : undefined}
              >
                <Button
                  variant="outline"
                  className={cn(
                    "h-12 w-full text-xs font-medium transition-colors sm:text-sm",
                    answered && isCorrect && "border-green-500 bg-green-500/10 text-green-500",
                    answered &&
                      isSelected &&
                      !isCorrect &&
                      "border-red-500 bg-red-500/10 text-red-500",
                  )}
                  onClick={() => handleAnswer(option.label)}
                  disabled={answered}
                >
                  {option.label}
                </Button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
