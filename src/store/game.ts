import { create } from "zustand"
import { persist } from "zustand/middleware"

export type GameId =
  | "whos-that"
  | "type-quiz"
  | "higher-lower"
  | "memory-match"
  | "pokemon-wordle"
  | "bingo"

interface HighScoreEntry {
  score: number
  streak: number
  date: string
}

interface GameStats {
  gamesPlayed: number
  totalCorrect: number
  totalAttempted: number
  bestStreak: number
}

interface GameState {
  scores: Record<string, HighScoreEntry[]>
  stats: Record<string, GameStats>
  recordGameResult: (
    gameId: GameId,
    result: { score: number; streak: number; correct: number; attempted: number },
  ) => void
  getHighScores: (gameId: GameId) => HighScoreEntry[]
  getStats: (gameId: GameId) => GameStats
  resetStats: (gameId: GameId) => void
}

const EMPTY_STATS: GameStats = {
  gamesPlayed: 0,
  totalCorrect: 0,
  totalAttempted: 0,
  bestStreak: 0,
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      scores: {},
      stats: {},

      recordGameResult: (gameId, { score, streak, correct, attempted }) => {
        const { scores, stats } = get()

        const existing = scores[gameId] ?? []
        const newEntry: HighScoreEntry = {
          score,
          streak,
          date: new Date().toISOString(),
        }
        const updatedScores = [...existing, newEntry]
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)

        const prev = stats[gameId] ?? { ...EMPTY_STATS }
        const updatedStats: GameStats = {
          gamesPlayed: prev.gamesPlayed + 1,
          totalCorrect: prev.totalCorrect + correct,
          totalAttempted: prev.totalAttempted + attempted,
          bestStreak: Math.max(prev.bestStreak, streak),
        }

        set({
          scores: { ...scores, [gameId]: updatedScores },
          stats: { ...stats, [gameId]: updatedStats },
        })
      },

      getHighScores: (gameId) => get().scores[gameId] ?? [],

      getStats: (gameId) => get().stats[gameId] ?? { ...EMPTY_STATS },

      resetStats: (gameId) => {
        const { scores, stats } = get()
        const { [gameId]: _s, ...restScores } = scores
        const { [gameId]: _st, ...restStats } = stats
        set({ scores: restScores, stats: restStats })
      },
    }),
    { name: "pokeindex-games" },
  ),
)
