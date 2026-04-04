import type { ReactNode } from "react"
import { ArrowLeft, Fire } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"

interface GameShellProps {
  title: string
  score: number
  streak: number
  children: ReactNode
}

export function GameShell({ title, score, streak, children }: GameShellProps) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/games">
            <Button variant="ghost" size="icon" aria-label="Back to games">
              <ArrowLeft className="size-4" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold">{title}</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Score</span>
            <motion.span
              key={score}
              initial={{ scale: 1.4, color: "var(--primary)" }}
              animate={{ scale: 1, color: "var(--foreground)" }}
              className="font-bold tabular-nums"
            >
              {score}
            </motion.span>
          </div>
          {streak > 0 && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1"
            >
              <Fire weight="fill" className="size-4 text-orange-500" />
              <span className="font-bold tabular-nums text-orange-500">{streak}</span>
            </motion.div>
          )}
        </div>
      </div>
      {children}
    </div>
  )
}
