import { useCallback, useMemo, useRef, useState } from "react"

import { ArrowClockwise, ArrowLeft, Check, Info, Trophy, X } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { useQueryClient } from "@tanstack/react-query"
import { motion, AnimatePresence } from "motion/react"

import { Button } from "@/components/ui/button"
import { pokemonDetailQueryOptions } from "@/api/query-options"
import { formatPokemonName } from "@/lib/formatters"
import { useGameStore } from "@/store/game"
import type { Pokemon } from "@/schemas/pokemon"

// ─── Criteria Pool ────────────────────────────────────────────────────────────

interface Criterion {
  label: string
  check: (p: Pokemon) => boolean
}

const CRITERIA_POOL: Criterion[] = [
  // Types
  { label: "Fire type", check: (p) => p.types.some((t) => t.type.name === "fire") },
  { label: "Water type", check: (p) => p.types.some((t) => t.type.name === "water") },
  { label: "Grass type", check: (p) => p.types.some((t) => t.type.name === "grass") },
  { label: "Electric type", check: (p) => p.types.some((t) => t.type.name === "electric") },
  { label: "Psychic type", check: (p) => p.types.some((t) => t.type.name === "psychic") },
  { label: "Ghost type", check: (p) => p.types.some((t) => t.type.name === "ghost") },
  { label: "Dragon type", check: (p) => p.types.some((t) => t.type.name === "dragon") },
  { label: "Dark type", check: (p) => p.types.some((t) => t.type.name === "dark") },
  { label: "Fairy type", check: (p) => p.types.some((t) => t.type.name === "fairy") },
  { label: "Steel type", check: (p) => p.types.some((t) => t.type.name === "steel") },
  { label: "Fighting type", check: (p) => p.types.some((t) => t.type.name === "fighting") },
  { label: "Poison type", check: (p) => p.types.some((t) => t.type.name === "poison") },
  { label: "Rock type", check: (p) => p.types.some((t) => t.type.name === "rock") },
  { label: "Ground type", check: (p) => p.types.some((t) => t.type.name === "ground") },
  { label: "Bug type", check: (p) => p.types.some((t) => t.type.name === "bug") },
  { label: "Ice type", check: (p) => p.types.some((t) => t.type.name === "ice") },
  { label: "Normal type", check: (p) => p.types.some((t) => t.type.name === "normal") },
  { label: "Flying type", check: (p) => p.types.some((t) => t.type.name === "flying") },
  // Generations (by dex number)
  { label: "Gen 1 (Kanto)", check: (p) => p.id >= 1 && p.id <= 151 },
  { label: "Gen 2 (Johto)", check: (p) => p.id >= 152 && p.id <= 251 },
  { label: "Gen 3 (Hoenn)", check: (p) => p.id >= 252 && p.id <= 386 },
  { label: "Gen 4 (Sinnoh)", check: (p) => p.id >= 387 && p.id <= 493 },
  { label: "Gen 5 (Unova)", check: (p) => p.id >= 494 && p.id <= 649 },
  { label: "Gen 6 (Kalos)", check: (p) => p.id >= 650 && p.id <= 721 },
  { label: "Gen 7 (Alola)", check: (p) => p.id >= 722 && p.id <= 809 },
  { label: "Gen 8 (Galar)", check: (p) => p.id >= 810 && p.id <= 905 },
  { label: "Gen 9 (Paldea)", check: (p) => p.id >= 906 && p.id <= 1025 },
  // Stats
  { label: "HP > 80", check: (p) => (p.stats.find((s) => s.stat.name === "hp")?.base_stat ?? 0) > 80 },
  { label: "HP ≤ 50", check: (p) => (p.stats.find((s) => s.stat.name === "hp")?.base_stat ?? 0) <= 50 },
  { label: "Attack > 100", check: (p) => (p.stats.find((s) => s.stat.name === "attack")?.base_stat ?? 0) > 100 },
  { label: "Speed > 100", check: (p) => (p.stats.find((s) => s.stat.name === "speed")?.base_stat ?? 0) > 100 },
  { label: "Speed ≤ 40", check: (p) => (p.stats.find((s) => s.stat.name === "speed")?.base_stat ?? 0) <= 40 },
  { label: "Sp. Atk > 100", check: (p) => (p.stats.find((s) => s.stat.name === "special-attack")?.base_stat ?? 0) > 100 },
  { label: "Defense > 100", check: (p) => (p.stats.find((s) => s.stat.name === "defense")?.base_stat ?? 0) > 100 },
  { label: "BST > 500", check: (p) => p.stats.reduce((s, st) => s + st.base_stat, 0) > 500 },
  { label: "BST ≤ 300", check: (p) => p.stats.reduce((s, st) => s + st.base_stat, 0) <= 300 },
  // Misc
  { label: "Dual type", check: (p) => p.types.length === 2 },
  { label: "Single type", check: (p) => p.types.length === 1 },
  { label: "Name starts A–F", check: (p) => p.name[0]! <= "f" },
  { label: "Name starts S–Z", check: (p) => p.name[0]! >= "s" },
  { label: "Name ≤ 7 chars", check: (p) => p.name.length <= 7 },
  { label: "Name ≥ 10 chars", check: (p) => p.name.length >= 10 },
  { label: "Pokédex # even", check: (p) => p.id % 2 === 0 },
  { label: "Pokédex # odd", check: (p) => p.id % 2 !== 0 },
  { label: "Pokédex # ≤ 100", check: (p) => p.id <= 100 },
  { label: "Weight < 10 kg", check: (p) => p.weight < 100 }, // weight in hectograms
  { label: "Weight > 100 kg", check: (p) => p.weight > 1000 },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function shuffleAndPick<T>(arr: T[], n: number): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy.slice(0, n)
}

function checkBingo(cells: CellState[]): number[][] {
  const lines: number[][] = []
  // rows
  for (let r = 0; r < 5; r++) {
    const row = Array.from({ length: 5 }, (_, c) => r * 5 + c)
    if (row.every((i) => cells[i]?.state === "correct")) lines.push(row)
  }
  // cols
  for (let c = 0; c < 5; c++) {
    const col = Array.from({ length: 5 }, (_, r) => r * 5 + c)
    if (col.every((i) => cells[i]?.state === "correct")) lines.push(col)
  }
  // diagonals
  const d1 = [0, 6, 12, 18, 24]
  const d2 = [4, 8, 12, 16, 20]
  if (d1.every((i) => cells[i]?.state === "correct")) lines.push(d1)
  if (d2.every((i) => cells[i]?.state === "correct")) lines.push(d2)
  return lines
}

// ─── Types ────────────────────────────────────────────────────────────────────

type CellState = {
  criterion: Criterion
  state: "empty" | "correct" | "incorrect"
  pokemonName: string | null
}

const HINTS = [
  "Each cell has a criterion — click it and enter a Pokémon that matches",
  "Use official names (e.g., \"mr-mime\", \"farfetchd\")",
  "Get 5 in a row (horizontal, vertical, or diagonal) for Bingo!",
  "You can keep filling the card for a higher score after getting Bingo",
] as const

// ─── Component ───────────────────────────────────────────────────────────────

export function BingoGame() {
  const qc = useQueryClient()
  const recordGameResult = useGameStore((s) => s.recordGameResult)

  const [cells, setCells] = useState<CellState[]>(() =>
    shuffleAndPick(CRITERIA_POOL, 25).map((c) => ({
      criterion: c,
      state: "empty",
      pokemonName: null,
    })),
  )
  const [selected, setSelected] = useState<number | null>(null)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const bingoLines = useMemo(() => checkBingo(cells), [cells])
  const winningCells = useMemo(() => new Set(bingoLines.flat()), [bingoLines])
  const correctCount = cells.filter((c) => c.state === "correct").length

  const newCard = useCallback(() => {
    setCells(
      shuffleAndPick(CRITERIA_POOL, 25).map((c) => ({
        criterion: c,
        state: "empty",
        pokemonName: null,
      })),
    )
    setSelected(null)
    setInput("")
    setError(null)
  }, [])

  const handleCellClick = useCallback(
    (i: number) => {
      if (cells[i]?.state !== "empty") return
      setSelected(i)
      setInput("")
      setError(null)
      setTimeout(() => inputRef.current?.focus(), 50)
    },
    [cells],
  )

  const handleSubmit = useCallback(async () => {
    if (selected == null || !input.trim()) return
    const name = input.trim().toLowerCase().replace(/\s+/g, "-")
    setLoading(true)
    setError(null)
    try {
      const data = await qc.fetchQuery(pokemonDetailQueryOptions(name))
      const criterion = cells[selected]!.criterion
      const isCorrect = criterion.check(data)
      setCells((prev) =>
        prev.map((cell, i) =>
          i === selected
            ? { ...cell, state: isCorrect ? "correct" : "incorrect", pokemonName: data.name }
            : cell,
        ),
      )
      setSelected(null)
      setInput("")
    } catch {
      setError(`"${formatPokemonName(name)}" not found — try a different name`)
    } finally {
      setLoading(false)
    }
  }, [selected, input, cells, qc])

  const handleFinish = useCallback(() => {
    recordGameResult("bingo", {
      score: correctCount,
      streak: bingoLines.length,
      correct: correctCount,
      attempted: cells.filter((c) => c.state !== "empty").length,
    })
    newCard()
  }, [recordGameResult, correctCount, bingoLines.length, cells, newCard])

  return (
    <div className="container mx-auto max-w-xl px-4 py-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to="/games">
            <Button variant="ghost" size="icon" aria-label="Back to games">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold">Pokédex Bingo</h1>
          <button
            onClick={() => setShowHint((p) => !p)}
            aria-label="How to play"
            className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <Info className="size-4" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          {bingoLines.length > 0 && (
            <span className="flex items-center gap-1 rounded-full bg-yellow-500/15 px-2.5 py-1 text-xs font-bold text-yellow-600 dark:text-yellow-400">
              <Trophy weight="fill" className="size-3.5" />
              {bingoLines.length} BINGO{bingoLines.length > 1 ? "S" : ""}!
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={newCard} className="gap-1.5">
            <ArrowClockwise className="size-4" />
            New Card
          </Button>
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

      {/* Progress */}
      <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>{correctCount}/25 filled</span>
        <span>{bingoLines.length > 0 ? `${bingoLines.length} line${bingoLines.length > 1 ? "s" : ""} complete` : "Fill a row, column, or diagonal"}</span>
      </div>

      {/* Bingo Grid */}
      <div className="mb-5 grid grid-cols-5 gap-1.5">
        {cells.map((cell, i) => {
          const isWinning = winningCells.has(i)
          const isSelected = selected === i
          return (
            <motion.button
              key={i}
              onClick={() => handleCellClick(i)}
              disabled={cell.state !== "empty"}
              whileHover={cell.state === "empty" ? { scale: 1.04 } : {}}
              whileTap={cell.state === "empty" ? { scale: 0.97 } : {}}
              className={`relative flex min-h-16 flex-col items-center justify-center rounded-xl border p-1.5 text-center text-[10px] leading-tight transition-all ${
                cell.state === "correct"
                  ? isWinning
                    ? "border-yellow-400/60 bg-yellow-400/20 text-yellow-700 dark:text-yellow-300 shadow-[0_0_12px_-2px_hsl(48_100%_50%/0.5)]"
                    : "border-green-500/40 bg-green-500/15 text-green-700 dark:text-green-400"
                  : cell.state === "incorrect"
                    ? "border-red-500/30 bg-red-500/10 text-red-500/70 opacity-60"
                    : isSelected
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-border/40 bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {cell.state === "correct" && (
                <Check weight="bold" className="absolute right-1 top-1 size-2.5 opacity-60" />
              )}
              {cell.state === "incorrect" && (
                <X weight="bold" className="absolute right-1 top-1 size-2.5 opacity-60" />
              )}
              <span className="font-medium">{cell.criterion.label}</span>
              {cell.pokemonName && (
                <span className="mt-0.5 truncate text-[9px] opacity-60 max-w-full px-0.5">
                  {formatPokemonName(cell.pokemonName)}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Input panel */}
      <AnimatePresence>
        {selected != null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="rounded-2xl border border-primary/30 bg-card/80 p-4 backdrop-blur-sm"
          >
            <p className="mb-1 text-xs text-muted-foreground">Selected criterion:</p>
            <p className="mb-3 font-semibold">{cells[selected]?.criterion.label}</p>
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                placeholder="Enter Pokémon name…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSubmit()
                  if (e.key === "Escape") setSelected(null)
                }}
                className="h-9 flex-1 rounded-lg border border-border/50 bg-muted/40 px-3 text-sm outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
              />
              <Button
                size="sm"
                onClick={() => void handleSubmit()}
                disabled={!input.trim() || loading}
              >
                {loading ? "…" : "Check"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelected(null)}
              >
                <X className="size-4" />
              </Button>
            </div>
            {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
            <p className="mt-2 text-[10px] text-muted-foreground">
              Tip: use the official name (e.g., "mr-mime", "farfetchd")
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Finish button */}
      {correctCount > 0 && selected == null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-center"
        >
          <Button variant="outline" size="sm" onClick={handleFinish} className="gap-1.5">
            <Trophy className="size-4" />
            Save Score & New Card
          </Button>
        </motion.div>
      )}
    </div>
  )
}
