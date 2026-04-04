import type { Icon } from "@phosphor-icons/react"
import {
  ArrowsDownUp,
  Cards,
  CheckSquare,
  Fire,
  GridNine,
  Lightning,
  Question,
} from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"
import { useGameStore, type GameId } from "@/store/game"

interface GameDef {
  id: GameId
  title: string
  description: string
  icon: Icon
  color: string
  to: string
}

const GAMES: GameDef[] = [
  {
    id: "whos-that",
    title: "Who's That Pokemon?",
    description: "Identify Pokemon from their silhouette",
    icon: Question,
    color: "from-purple-500/20 to-indigo-500/20",
    to: "/games/whos-that",
  },
  {
    id: "type-quiz",
    title: "Type Matchup Quiz",
    description: "Test your type effectiveness knowledge",
    icon: Lightning,
    color: "from-yellow-500/20 to-orange-500/20",
    to: "/games/type-quiz",
  },
  {
    id: "higher-lower",
    title: "Higher or Lower",
    description: "Guess which Pokemon has the higher stat",
    icon: ArrowsDownUp,
    color: "from-red-500/20 to-pink-500/20",
    to: "/games/higher-lower",
  },
  {
    id: "memory-match",
    title: "Memory Match",
    description: "Find matching Pokemon pairs",
    icon: Cards,
    color: "from-emerald-500/20 to-teal-500/20",
    to: "/games/memory-match",
  },
  {
    id: "pokemon-wordle",
    title: "Pokemon Wordle",
    description: "Guess the Pokemon in 6 tries with clues",
    icon: GridNine,
    color: "from-green-600/20 to-lime-500/20",
    to: "/games/pokemon-wordle",
  },
  {
    id: "bingo",
    title: "Pokédex Bingo",
    description: "Fill a 5×5 bingo card with matching Pokémon",
    icon: CheckSquare,
    color: "from-sky-500/20 to-blue-600/20",
    to: "/games/bingo",
  },
]

export function GameHub() {
  const getStats = useGameStore((s) => s.getStats)
  const getHighScores = useGameStore((s) => s.getHighScores)

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid gap-4 sm:grid-cols-2"
    >
      {GAMES.map((game) => {
        const stats = getStats(game.id)
        const highScores = getHighScores(game.id)
        const best = highScores[0]

        return (
          <motion.div key={game.id} variants={staggerItem}>
            <Link
              to={game.to}
              className={cn(
                "group relative block overflow-hidden rounded-2xl border border-border/50 p-4 sm:p-6",
                "bg-card/80 backdrop-blur-sm transition-all duration-300",
                "hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30",
              )}
            >
              <div
                className={cn(
                  "absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity group-hover:opacity-100",
                  game.color,
                )}
              />
              <div className="relative">
                <game.icon weight="duotone" className="size-8 text-primary" />
                <h3 className="mt-3 text-lg font-bold">{game.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {game.description}
                </p>
                {stats.gamesPlayed > 0 && (
                  <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
                    {best && (
                      <span>
                        Best: <span className="font-semibold text-foreground">{best.score}</span>
                      </span>
                    )}
                    <span>
                      Played: <span className="font-semibold text-foreground">{stats.gamesPlayed}</span>
                    </span>
                    {stats.bestStreak > 0 && (
                      <span className="flex items-center gap-0.5">
                        <Fire weight="fill" className="size-3 text-orange-500" />
                        <span className="font-semibold text-orange-500">{stats.bestStreak}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
