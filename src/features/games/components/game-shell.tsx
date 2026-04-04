import { type ReactNode, useState } from "react"
import { ArrowLeft, Fire, Info, X } from "@phosphor-icons/react"
import { Link } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"

import { Button } from "@/components/ui/button"

interface GameShellProps {
  title: string
  score: number
  streak: number
  hints?: readonly string[]
  children: ReactNode
}

export function GameShell({ title, score, streak, hints, children }: GameShellProps) {
  const [showHint, setShowHint] = useState(false)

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
          {hints && hints.length > 0 && (
            <button
              onClick={() => setShowHint((p) => !p)}
              aria-label="How to play"
              className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              <Info className="size-4" />
            </button>
          )}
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

      <AnimatePresence>
        {showHint && hints && (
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
                {hints.map((hint, i) => (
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

      {children}
    </div>
  )
}

export function GameHintButton({ hints }: { hints: readonly string[] }) {
  const [showHint, setShowHint] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowHint((p) => !p)}
        aria-label="How to play"
        className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
      >
        <Info className="size-4" />
      </button>

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="col-span-full overflow-hidden"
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
                {hints.map((hint, i) => (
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
    </>
  )
}
