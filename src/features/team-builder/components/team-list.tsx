import { Trash } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "motion/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Team {
  id: string
  name: string
  members: number[]
}

interface TeamListProps {
  teams: Team[]
  activeTeamId: string | null
  onLoad: (id: string) => void
  onDelete: (id: string) => void
}

export function TeamList({ teams, activeTeamId, onLoad, onDelete }: TeamListProps) {
  if (teams.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No saved teams yet. Create one to get started.
      </p>
    )
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {teams.map((team) => {
          const isActive = team.id === activeTeamId
          return (
            <motion.div
              key={team.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={cn(
                "bg-card flex items-center justify-between rounded-xl border p-3",
                isActive && "border-primary/50 ring-1 ring-primary/20",
              )}
            >
              <button
                onClick={() => onLoad(team.id)}
                className="flex flex-1 flex-col items-start text-left"
              >
                <span className="text-sm font-semibold">{team.name}</span>
                <span className="text-muted-foreground text-xs">
                  {team.members.length}/6 members
                </span>
              </button>
              <Button
                variant="destructive"
                size="icon-xs"
                onClick={() => onDelete(team.id)}
                aria-label={`Delete ${team.name}`}
              >
                <Trash size={14} />
              </Button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
