import { useCallback, useMemo, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { motion, AnimatePresence } from "motion/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { Button } from "@/components/ui/button"
import { useGamePokemon } from "@/features/games/hooks/use-game-pokemon"
import { useGameSession } from "@/features/games/hooks/use-game-session"
import { GameShell } from "@/features/games/components/game-shell"
import { GameOverDialog } from "@/features/games/components/game-over-dialog"
import { formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import type { Pokemon } from "@/schemas/pokemon"

import { PokemonSearch } from "./pokemon-search"
import { WordleClueRow } from "./wordle-clue-row"

const HINTS = [
  "Guess the hidden Pokémon in 6 tries",
  "Each guess reveals clues: type, generation, and stat comparisons",
  "Green = exact match, Yellow = close, Red = wrong",
  "Use the clues to narrow down your next guess!",
] as const

const MAX_GUESSES = 6

type GamePhase = "playing" | "won" | "lost"

interface GuessEntry {
  pokemon: Pokemon
}

export function PokemonWordleGame() {
  const navigate = useNavigate()
  const { isReady, getRandomIds } = useGamePokemon()
  const session = useGameSession("pokemon-wordle")

  const [targetId, setTargetId] = useState<number | null>(() => null)
  const [guesses, setGuesses] = useState<ReadonlyArray<GuessEntry>>([])
  const [phase, setPhase] = useState<GamePhase>("playing")
  const [initialized, setInitialized] = useState(false)

  const guessedIds = useMemo(
    () => new Set(guesses.map((g) => g.pokemon.id)),
    [guesses],
  )

  if (isReady && !initialized) {
    const [id] = getRandomIds(1)
    setTargetId(id)
    setInitialized(true)
  }

  const { data: targetPokemon } = useQuery({
    ...pokemonDetailQueryOptions(targetId ?? 0),
    enabled: targetId !== null,
  })

  const handleGuess = useCallback(
    (guessedPokemon: Pokemon) => {
      if (phase !== "playing" || !targetPokemon) return

      const newGuesses = [...guesses, { pokemon: guessedPokemon }]
      setGuesses(newGuesses)

      if (guessedPokemon.id === targetPokemon.id) {
        setPhase("won")
        session.submitAnswer(true, MAX_GUESSES - newGuesses.length + 1)
        session.endGame()
      } else if (newGuesses.length >= MAX_GUESSES) {
        setPhase("lost")
        session.submitAnswer(false)
        session.endGame()
      }
    },
    [phase, targetPokemon, guesses, session],
  )

  const handleNewGame = useCallback(() => {
    if (!isReady) return
    const [id] = getRandomIds(1)
    setTargetId(id)
    setGuesses([])
    setPhase("playing")
    session.restart()
  }, [isReady, getRandomIds, session])

  if (!isReady || !targetPokemon) {
    return (
      <GameShell title="Pokemon Wordle" score={session.score} streak={session.streak} hints={HINTS}>
        <div className="flex items-center justify-center py-20">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </GameShell>
    )
  }

  const targetSprite =
    targetPokemon.sprites.other["official-artwork"].front_default ??
    targetPokemon.sprites.front_default

  return (
    <GameShell title="Pokemon Wordle" score={session.score} streak={session.streak} hints={HINTS}>
      <div className="space-y-4">
        <p className="text-center text-sm text-muted-foreground">
          Guess the Pokemon in {MAX_GUESSES} tries. Each guess reveals clues.
        </p>

        <div className="scrollbar-none overflow-x-auto">
          <div className="min-w-[360px]">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
              <span>Pokemon</span>
              <span>Type 1</span>
              <span>Type 2</span>
              <span>Gen</span>
              <span>BST</span>
              <span>Height</span>
              <span>Weight</span>
            </div>

            <div className="mt-1.5 space-y-1.5">
              <AnimatePresence mode="popLayout">
                {guesses.map((entry, index) => (
                  <WordleClueRow
                    key={entry.pokemon.id}
                    guess={entry.pokemon}
                    target={targetPokemon}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {phase === "playing" && (
          <div className="space-y-2">
            <GuessInput onGuess={handleGuess} guessedIds={guessedIds} />
            <p className="text-center text-xs text-muted-foreground">
              {MAX_GUESSES - guesses.length} guess{MAX_GUESSES - guesses.length !== 1 ? "es" : ""} remaining
            </p>
          </div>
        )}

        <AnimatePresence>
          {phase === "won" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3 rounded-2xl border bg-card/80 p-6 backdrop-blur-sm"
            >
              <h2 className="text-xl font-bold text-green-500">Correct!</h2>
              <div className="flex items-center gap-3">
                {targetSprite && (
                  <img src={targetSprite} alt={targetPokemon.name} className="size-16" />
                )}
                <span className="text-lg font-bold">
                  {formatPokemonName(targetPokemon.name)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Guessed in {guesses.length} {guesses.length === 1 ? "try" : "tries"}
              </p>
              <Button onClick={handleNewGame}>New Game</Button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "lost" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3 rounded-2xl border bg-card/80 p-6 backdrop-blur-sm"
            >
              <h2 className="text-xl font-bold text-red-500">Game Over</h2>
              <p className="text-sm text-muted-foreground">The answer was:</p>
              <div className="flex items-center gap-3">
                {targetSprite && (
                  <img src={targetSprite} alt={targetPokemon.name} className="size-16" />
                )}
                <span className="text-lg font-bold">
                  {formatPokemonName(targetPokemon.name)}
                </span>
              </div>
              <Button onClick={handleNewGame}>New Game</Button>
            </motion.div>
          )}
        </AnimatePresence>

        {session.isGameOver && (
          <GameOverDialog
            score={session.score}
            bestStreak={session.bestStreak}
            round={session.round}
            onPlayAgain={handleNewGame}
            onBackToHub={() => navigate({ to: "/games" })}
          />
        )}
      </div>
    </GameShell>
  )
}

interface GuessInputProps {
  onGuess: (pokemon: Pokemon) => void
  guessedIds: ReadonlySet<number>
}

function GuessInput({ onGuess, guessedIds }: GuessInputProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const { data: guessedPokemon, isFetching } = useQuery({
    ...pokemonDetailQueryOptions(selectedId ?? 0),
    enabled: selectedId !== null,
  })

  if (guessedPokemon && selectedId !== null) {
    onGuess(guessedPokemon)
    setSelectedId(null)
  }

  return (
    <div className={cn("relative", isFetching && "opacity-70 pointer-events-none")}>
      <PokemonSearch
        onSelect={setSelectedId}
        guessedIds={guessedIds}
        disabled={isFetching}
      />
      {isFetching && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      )}
    </div>
  )
}
