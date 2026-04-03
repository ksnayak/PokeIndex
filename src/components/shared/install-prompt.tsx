import { useEffect, useState } from "react"

import { DeviceMobileCamera, X } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"

import { Button } from "@/components/ui/button"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

const DISMISSED_KEY = "pokeindex-install-dismissed"

export function InstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DISMISSED_KEY) === "true",
  )

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setPromptEvent(e as BeforeInstallPromptEvent)
    }
    window.addEventListener("beforeinstallprompt", handler)
    return () => window.removeEventListener("beforeinstallprompt", handler)
  }, [])

  const handleInstall = async () => {
    if (!promptEvent) return
    await promptEvent.prompt()
    const { outcome } = await promptEvent.userChoice
    if (outcome === "accepted") {
      setPromptEvent(null)
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    localStorage.setItem(DISMISSED_KEY, "true")
  }

  const visible = !!promptEvent && !dismissed

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30, delay: 1 }}
          className="fixed bottom-20 right-4 z-50 md:bottom-4"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-border/50 bg-card p-3 shadow-lg">
            <DeviceMobileCamera className="size-8 shrink-0 text-primary" weight="duotone" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold">Install PokéIndex</span>
              <span className="text-xs text-muted-foreground">Add to your home screen</span>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" onClick={handleInstall}>
                Install
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDismiss}
                aria-label="Dismiss install prompt"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
