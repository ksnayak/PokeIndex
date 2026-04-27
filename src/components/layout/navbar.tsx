import { useRef, useState } from "react"

import {
  CaretDown,
  Moon,
  ShuffleAngular,
  Sun,
  ImagesSquare,
  MagnifyingGlass,
} from "@phosphor-icons/react"
import { AppearancePopover } from "@/components/shared/appearance-popover"
import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { POKEMON_TOTAL } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useSettingsStore } from "@/store/settings"

const PRIMARY_NAV = [
  { to: "/", label: "Dex" },
  { to: "/favorites", label: "Favorites" },
  { to: "/compare", label: "Compare" },
  { to: "/team", label: "Team" },
  { to: "/games", label: "Games" },
] as const

const MORE_NAV = [
  { to: "/stats", label: "Stats" },
  { to: "/pokedex", label: "Tracker" },
  { to: "/movedex", label: "Moves" },
  { to: "/items", label: "Items" },
  { to: "/natures", label: "Natures" },
  { to: "/regions", label: "Regions" },
  { to: "/stat-explorer", label: "Charts" },
] as const

function isActive(to: string, currentPath: string) {
  return to === "/" ? currentPath === "/" : currentPath.startsWith(to)
}

interface NavbarProps {
  onOpenCommandPalette: () => void
}

export function Navbar({ onOpenCommandPalette }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const router = useRouterState()
  const navigate = useNavigate()
  const currentPath = router.location.pathname
  const { useAnimatedSprites, toggleAnimatedSprites } = useSettingsStore()
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  const moreIsActive = MORE_NAV.some((item) => isActive(item.to, currentPath))

  function handleRandomPokemon() {
    const id = Math.floor(Math.random() * POKEMON_TOTAL) + 1
    void navigate({ to: "/pokemon/$id", params: { id: String(id) } })
  }

  return (
    <header className="bg-background/60 backdrop-blur-xl sticky top-0 z-50 border-b border-border/50">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/" className="text-heading shrink-0 text-lg tracking-tight">
            Pok
            <span className="text-primary glow-primary-text">
              &eacute;
            </span>
            Index
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 md:flex"
          >
            {PRIMARY_NAV.map(({ to, label }) => {
              const active = isActive(to, currentPath)
              return (
                <Link
                  key={to}
                  to={to}
                  className={cn(
                    "relative shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200",
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute inset-0 rounded-lg bg-primary/10 glow-primary"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              )
            })}

            {/* More dropdown */}
            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                onClick={() => setMoreOpen((p) => !p)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors duration-200",
                  moreIsActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                )}
              >
                {moreIsActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-lg bg-primary/10"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative z-10">More</span>
                <CaretDown
                  weight="bold"
                  className={cn(
                    "relative z-10 size-3 transition-transform duration-200",
                    moreOpen && "rotate-180",
                  )}
                />
              </button>

              <AnimatePresence>
                {moreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full z-50 mt-1 min-w-[160px] overflow-hidden rounded-xl border border-border/50 bg-card/95 p-1 shadow-xl backdrop-blur-xl"
                  >
                    {MORE_NAV.map(({ to, label }) => {
                      const active = isActive(to, currentPath)
                      return (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setMoreOpen(false)}
                          className={cn(
                            "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                            active
                              ? "bg-primary/10 text-primary"
                              : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                          )}
                        >
                          {label}
                        </Link>
                      )
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Command palette trigger */}
          <button
            onClick={onOpenCommandPalette}
            aria-label="Open command palette"
            className="hidden items-center gap-1.5 rounded-lg border border-border/50 bg-muted/30 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted sm:flex"
          >
            <MagnifyingGlass className="size-3.5" />
            <span>Search</span>
            <kbd className="ml-1 rounded border border-border/50 px-1 py-0.5 text-[10px]">⌘K</kbd>
          </button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleRandomPokemon}
            aria-label="Random Pokémon"
            title="I'm Feeling Lucky"
            className="gap-1.5"
          >
            <ShuffleAngular weight="bold" className="size-4" />
            <span className="hidden lg:inline">Random</span>
          </Button>

          <button
            onClick={toggleAnimatedSprites}
            aria-label={useAnimatedSprites ? "Disable animated sprites" : "Enable animated sprites"}
            aria-pressed={useAnimatedSprites}
            title="Toggle animated sprites"
            className={cn(
              "relative inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-all duration-200",
              useAnimatedSprites
                ? "bg-primary/15 text-primary ring-1 ring-primary/40 shadow-[0_0_10px_-3px_hsl(var(--primary)/0.6)]"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
            )}
          >
            <motion.div
              animate={useAnimatedSprites ? { rotate: [0, -10, 10, -6, 6, 0] } : { rotate: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              <ImagesSquare weight={useAnimatedSprites ? "fill" : "bold"} className="size-4" />
            </motion.div>
            <span className="hidden lg:inline">Animated</span>
            {useAnimatedSprites && (
              <motion.span
                className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary shadow-[0_0_6px_1px_hsl(var(--primary)/0.8)]"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              />
            )}
          </button>

          <AppearancePopover />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="gap-1.5"
          >
            {theme === "dark" ? (
              <>
                <Sun weight="bold" className="size-4" />
                <span className="hidden lg:inline">Light</span>
              </>
            ) : (
              <>
                <Moon weight="bold" className="size-4" />
                <span className="hidden lg:inline">Dark</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
