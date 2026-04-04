import { useCallback, useEffect, useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { motion, AnimatePresence } from "motion/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { Button } from "@/components/ui/button"
import { AnswerFeedback } from "@/features/games/components/answer-feedback"
import { GameOverDialog } from "@/features/games/components/game-over-dialog"
import { GameShell } from "@/features/games/components/game-shell"
import { useGamePokemon } from "@/features/games/hooks/use-game-pokemon"
import { useGameSession } from "@/features/games/hooks/use-game-session"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

import { SilhouetteImage } from "./silhouette-image"

const HINTS = [
  "Identify the Pokémon from its darkened silhouette",
  "Pick the correct name from 4 options",
  "10 rounds per game — score as many as you can",
  "Build streaks for bonus bragging rights!",
] as const

const TOTAL_ROUNDS = 10
const OPTIONS_COUNT = 4
const ADVANCE_DELAY = 1500

interface RoundState {
  correctId: number
  optionNames: readonly string[]
  correctName: string
}

function shuffleArray<T>(array: readonly T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function WhosThatGame() {
  const navigate = useNavigate()
  const { isReady, getRandomItems } = useGamePokemon()
  const session = useGameSession("whos-that")

  const [roundState, setRoundState] = useState<RoundState | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [usedIds, setUsedIds] = useState<Set<number>>(new Set())

  const generateRound = useCallback(() => {
    if (!isReady) return

    const items = getRandomItems(OPTIONS_COUNT, usedIds)
    if (items.length < OPTIONS_COUNT) return

    const correctIndex = Math.floor(Math.random() * OPTIONS_COUNT)
    const correctItem = items[correctIndex]
    const correctId = Number(correctItem.url.match(/\/(\d+)\/?$/)?.[1] ?? 0)
    const correctName = formatPokemonName(correctItem.name)

    const optionNames = shuffleArray(items.map((item) => formatPokemonName(item.name)))

    setRoundState({ correctId, optionNames, correctName })
    setRevealed(false)
    setSelectedAnswer(null)
    setUsedIds((prev) => new Set([...prev, correctId]))
  }, [isReady, getRandomItems, usedIds])

  useEffect(() => {
    if (isReady && !roundState && !session.isGameOver) {
      generateRound()
    }
  }, [isReady, roundState, session.isGameOver, generateRound])

  const { data: pokemon, isPending: isLoadingPokemon } = useQuery({
    ...pokemonDetailQueryOptions(roundState?.correctId ?? 1),
    enabled: roundState !== null,
  })

  const artworkUrl = useMemo(
    () => pokemon?.sprites.other["official-artwork"].front_default ?? "",
    [pokemon],
  )

  const handleAnswer = useCallback(
    (name: string) => {
      if (revealed || !roundState) return

      setSelectedAnswer(name)
      setRevealed(true)

      const isCorrect = name === roundState.correctName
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
    [revealed, roundState, session],
  )

  const handlePlayAgain = useCallback(() => {
    session.restart()
    setRoundState(null)
    setUsedIds(new Set())
  }, [session])

  const handleBackToHub = useCallback(() => {
    navigate({ to: "/games" })
  }, [navigate])

  if (!isReady) {
    return (
      <GameShell title="Who's That Pokemon?" score={0} streak={0} hints={HINTS}>
        <div className="flex flex-col items-center gap-4 py-16">
          <div className="h-48 w-48 animate-pulse rounded-full bg-muted sm:h-64 sm:w-64" />
          <p className="text-sm text-muted-foreground">Loading Pokemon data...</p>
        </div>
      </GameShell>
    )
  }

  if (session.isGameOver) {
    return (
      <GameShell title="Who's That Pokemon?" score={session.score} streak={session.streak} hints={HINTS}>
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
    <GameShell title="Who's That Pokemon?" score={session.score} streak={session.streak} hints={HINTS}>
      <div className="flex flex-col items-center gap-6">
        <p className="text-sm text-muted-foreground">
          Round {session.round} / {TOTAL_ROUNDS}
        </p>

        <div className="relative flex h-56 w-56 items-center justify-center sm:h-72 sm:w-72">
          {isLoadingPokemon || !artworkUrl ? (
            <div className="h-48 w-48 animate-pulse rounded-full bg-muted sm:h-64 sm:w-64" />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={roundState?.correctId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <SilhouetteImage src={artworkUrl} alt="Mystery Pokemon" revealed={revealed} />
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="flex min-h-[64px] items-center justify-center">
          <AnswerFeedback isCorrect={session.lastAnswerCorrect} />
        </div>

        {revealed && roundState && selectedAnswer !== roundState.correctName && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-medium text-muted-foreground"
          >
            It was <span className="font-bold text-foreground">{roundState.correctName}</span>!
          </motion.p>
        )}

        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          {roundState?.optionNames.map((name) => {
            const isCorrect = name === roundState.correctName
            const isSelected = name === selectedAnswer

            return (
              <motion.div
                key={name}
                whileHover={!revealed ? { scale: 1.03 } : undefined}
                whileTap={!revealed ? { scale: 0.97 } : undefined}
              >
                <Button
                  variant="outline"
                  className={cn(
                    "h-12 w-full text-sm font-medium transition-colors",
                    revealed && isCorrect && "border-green-500 bg-green-500/10 text-green-500",
                    revealed &&
                      isSelected &&
                      !isCorrect &&
                      "border-red-500 bg-red-500/10 text-red-500",
                  )}
                  onClick={() => handleAnswer(name)}
                  disabled={revealed}
                >
                  {name}
                </Button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </GameShell>
  )
}
