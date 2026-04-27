import { type ReactNode, useEffect, useState } from "react"

import { CommandPalette } from "@/components/shared/command-palette"
import { InstallPrompt } from "@/components/shared/install-prompt"
import { OfflineIndicator } from "@/components/shared/offline-indicator"
import { useSettingsStore } from "@/store/settings"

import { MobileNav } from "./mobile-nav"
import { Navbar } from "./navbar"

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [cmdOpen, setCmdOpen] = useState(false)
  const colorPalette = useSettingsStore((s) => s.colorPalette)
  const glowIntensity = useSettingsStore((s) => s.glowIntensity)

  useEffect(() => {
    const root = document.documentElement
    if (colorPalette === "default") {
      root.removeAttribute("data-palette")
    } else {
      root.setAttribute("data-palette", colorPalette)
    }
  }, [colorPalette])

  useEffect(() => {
    const root = document.documentElement
    if (glowIntensity === "none") {
      root.removeAttribute("data-intensity")
    } else {
      root.setAttribute("data-intensity", glowIntensity)
    }
  }, [glowIntensity])

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [])

  return (
    <div className="bg-background min-h-svh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar onOpenCommandPalette={() => setCmdOpen(true)} />
      <main id="main-content" tabIndex={-1} className="pb-16 md:pb-0">{children}</main>
      <MobileNav />
      <OfflineIndicator />
      <InstallPrompt />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  )
}
