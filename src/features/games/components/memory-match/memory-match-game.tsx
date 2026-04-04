import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Link } from "@tanstack/react-router"
import { ArrowLeft, Info, X } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { useGamePokemon } from "@/features/games/hooks/use-game-pokemon"
import { useGameStore } from "@/store/game"
import { cn } from "@/lib/utils"

const HINTS = [
  "Flip cards to reveal Pokémon — find all matching pairs",
  "Only 2 cards can be flipped at once",
  "Fewer moves = better score. Try to remember positions!",
  "Choose Easy (6 pairs), Normal (8), or Hard (12)",
] as const

import { DifficultySelector } from "./difficulty-selector"
import { MemoryCard } from "./memory-card"

type Difficulty = "easy" | "normal" | "hard"

interface Card {
  id: number
  pokemonId: number
  isFlipped: boolean
  isMatched: boolean
}

const DIFFICULTY_CONFIG: Record<Difficulty, { pairs: number; cols: number }> = {
  easy: { pairs: 6, cols: 4 },
  normal: { pairs: 8, cols: 4 },
  hard: { pairs: 10, cols: 5 },
}

function shuffleArray<T>(array: readonly T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = temp
  }
  return shuffled
}

function calculateScore(pairs: number, moves: number, elapsedSeconds: number): number {
  const baseScore = pairs * 100
  const minimumMoves = pairs
  const penalty = Math.max(0, moves - minimumMoves) * 5
  const timeBonus = elapsedSeconds < 30 ? 50 : elapsedSeconds < 60 ? 25 : 0
  return Math.max(0, baseScore - penalty + timeBonus)
}

export function MemoryMatchGame() {
  const { isReady, getRandomIds } = useGamePokemon()
  const recordGameResult = useGameStore((s) => s.recordGameResult)

  const [showHint, setShowHint] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [cards, setCards] = useState<readonly Card[]>([])
  const [firstFlip, setFirstFlip] = useState<number | null>(null)
  const [_secondFlip, setSecondFlip] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [isChecking, setIsChecking] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameComplete, setGameComplete] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef<number>(0)

  const totalPairs = difficulty ? DIFFICULTY_CONFIG[difficulty].pairs : 0

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now()
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 200)
  }, [])

  useEffect(() => {
    return () => stopTimer()
  }, [stopTimer])

  const initializeGame = useCallback(
    (diff: Difficulty) => {
      if (!isReady) return

      const config = DIFFICULTY_CONFIG[diff]
      const pokemonIds = getRandomIds(config.pairs)

      const cardPairs: Card[] = pokemonIds.flatMap((pokemonId, i) => [
        { id: i * 2, pokemonId, isFlipped: false, isMatched: false },
        { id: i * 2 + 1, pokemonId, isFlipped: false, isMatched: false },
      ])

      setDifficulty(diff)
      setCards(shuffleArray(cardPairs))
      setFirstFlip(null)
      setSecondFlip(null)
      setMoves(0)
      setMatchedPairs(0)
      setIsChecking(false)
      setGameStarted(false)
      setGameComplete(false)
      setElapsed(0)
      stopTimer()
    },
    [isReady, getRandomIds, stopTimer],
  )

  const handleCardClick = useCallback(
    (index: number) => {
      if (isChecking || gameComplete) return
      const card = cards[index]
      if (card.isFlipped || card.isMatched) return

      if (!gameStarted) {
        setGameStarted(true)
        startTimer()
      }

      if (firstFlip === null) {
        setCards((prev) =>
          prev.map((c, i) => (i === index ? { ...c, isFlipped: true } : c)),
        )
        setFirstFlip(index)
        return
      }

      if (firstFlip === index) return

      setCards((prev) =>
        prev.map((c, i) => (i === index ? { ...c, isFlipped: true } : c)),
      )
      setSecondFlip(index)
      setIsChecking(true)
      setMoves((prev) => prev + 1)

      const firstCard = cards[firstFlip]

      if (firstCard.pokemonId === card.pokemonId) {
        const newMatchedPairs = matchedPairs + 1
        setCards((prev) =>
          prev.map((c, i) =>
            i === firstFlip || i === index ? { ...c, isMatched: true, isFlipped: true } : c,
          ),
        )
        setMatchedPairs(newMatchedPairs)
        setFirstFlip(null)
        setSecondFlip(null)
        setIsChecking(false)

        if (newMatchedPairs === totalPairs) {
          stopTimer()
          const finalElapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
          setElapsed(finalElapsed)
          setGameComplete(true)
          const score = calculateScore(totalPairs, moves + 1, finalElapsed)
          recordGameResult("memory-match", {
            score,
            streak: newMatchedPairs,
            correct: newMatchedPairs,
            attempted: moves + 1,
          })
        }
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) =>
              i === firstFlip || i === index ? { ...c, isFlipped: false } : c,
            ),
          )
          setFirstFlip(null)
          setSecondFlip(null)
          setIsChecking(false)
        }, 800)
      }
    },
    [
      cards,
      firstFlip,
      isChecking,
      gameComplete,
      gameStarted,
      matchedPairs,
      moves,
      totalPairs,
      startTimer,
      stopTimer,
      recordGameResult,
    ],
  )

  const handlePlayAgain = useCallback(() => {
    if (difficulty) {
      initializeGame(difficulty)
    }
  }, [difficulty, initializeGame])

  const handleChangeDifficulty = useCallback(() => {
    setDifficulty(null)
    setCards([])
    setGameComplete(false)
    stopTimer()
  }, [stopTimer])

  const gridCols = useMemo(() => {
    if (!difficulty) return ""
    const cols = DIFFICULTY_CONFIG[difficulty].cols
    return cols === 5 ? "grid-cols-4 sm:grid-cols-5" : "grid-cols-3 sm:grid-cols-4"
  }, [difficulty])

  if (!difficulty) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <Link to="/games">
            <Button variant="ghost" size="icon" aria-label="Back to games">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold">Memory Match</h1>
          <button
            onClick={() => setShowHint((p) => !p)}
            aria-label="How to play"
            className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Info className="size-4" />
          </button>
        </div>
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-5 overflow-hidden"
            >
              <div className="rounded-xl border border-border/50 bg-card/80 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to Play</span>
                  <button
                    onClick={() => setShowHint(false)}
                    className="rounded-md p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Close hints"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <ul className="space-y-1.5">
                  {HINTS.map((hint, i) => (
                    <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                      <span className="shrink-0 text-primary">•</span>
                      <span>{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {isReady ? (
          <DifficultySelector onSelect={initializeGame} />
        ) : (
          <div className="flex items-center justify-center py-20">
            <div className="text-sm text-muted-foreground">Loading Pokemon data...</div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/games">
            <Button variant="ghost" size="icon" aria-label="Back to games">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold">Memory Match</h1>
          <button
            onClick={() => setShowHint((p) => !p)}
            aria-label="How to play"
            className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Info className="size-4" />
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Moves</span>
            <motion.span
              key={moves}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              className="font-bold tabular-nums"
            >
              {moves}
            </motion.span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Pairs</span>
            <motion.span
              key={matchedPairs}
              initial={{ scale: 1.3, color: "var(--primary)" }}
              animate={{ scale: 1, color: "var(--foreground)" }}
              className="font-bold tabular-nums"
            >
              {matchedPairs}/{totalPairs}
            </motion.span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Time</span>
            <span className="font-bold tabular-nums">{elapsed}s</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-5 overflow-hidden"
          >
            <div className="rounded-xl border border-border/50 bg-card/80 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">How to Play</span>
                <button
                  onClick={() => setShowHint(false)}
                  className="rounded-md p-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close hints"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <ul className="space-y-1.5">
                {HINTS.map((hint, i) => (
                  <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                    <span className="shrink-0 text-primary">•</span>
                    <span>{hint}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={cn(
          "mx-auto grid gap-3",
          gridCols,
          difficulty === "hard" ? "max-w-xl" : "max-w-lg",
        )}
      >
        {cards.map((card, index) => (
          <MemoryCard
            key={card.id}
            pokemonId={card.pokemonId}
            isFlipped={card.isFlipped}
            isMatched={card.isMatched}
            onClick={() => handleCardClick(index)}
            disabled={isChecking || gameComplete}
            index={index}
          />
        ))}
      </div>

      {gameComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-8 flex flex-col items-center gap-6 rounded-2xl border bg-card/80 p-8 backdrop-blur-sm"
        >
          <h2 className="text-2xl font-bold">All Pairs Found!</h2>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-3xl font-bold text-primary">
                {calculateScore(totalPairs, moves, elapsed)}
              </p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-orange-500">{moves}</p>
              <p className="text-xs text-muted-foreground">Moves</p>
            </div>
            <div>
              <p className="text-3xl font-bold">{elapsed}s</p>
              <p className="text-xs text-muted-foreground">Time</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleChangeDifficulty}>
              Change Difficulty
            </Button>
            <Button onClick={handlePlayAgain}>Play Again</Button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
