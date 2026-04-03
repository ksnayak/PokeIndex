import { useState } from "react"
import { motion } from "motion/react"
import { X, FloppyDisk } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TeamSaveDialogProps {
  onSave: (name: string) => void
  onClose: () => void
  isOpen: boolean
}

export function TeamSaveDialog({ onSave, onClose, isOpen }: TeamSaveDialogProps) {
  const [name, setName] = useState("")

  if (!isOpen) return null

  const handleSave = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSave(trimmed)
    setName("")
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div
        className="bg-card w-full max-w-sm rounded-2xl border shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold">Save Team</h3>
          <Button variant="ghost" size="icon-xs" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>
        <div className="p-4">
          <label className="text-sm font-medium" htmlFor="team-name">
            Team Name
          </label>
          <input
            id="team-name"
            type="text"
            placeholder="My awesome team"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave()
            }}
            className={cn(
              "mt-1 w-full rounded-lg border bg-transparent px-3 py-2 text-sm",
              "placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50",
            )}
            autoFocus
          />
        </div>
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} disabled={!name.trim()}>
            <FloppyDisk size={14} data-icon="inline-start" />
            Save
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
