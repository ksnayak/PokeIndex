import { useState } from "react"

import type { Icon } from "@phosphor-icons/react"
import {
  Bag,
  BookBookmark,
  ChartBar,
  DotsThreeOutline,
  GameController,
  Globe,
  Heart,
  House,
  Lightning,
  Scales,
  UsersThree,
  X,
} from "@phosphor-icons/react"
import { Link, useRouterState } from "@tanstack/react-router"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import {
  COLOR_PALETTES,
  GLOW_INTENSITIES,
  useSettingsStore,
} from "@/store/settings"

const PRIMARY_ITEMS: readonly { to: string; label: string; icon: Icon }[] = [
  { to: "/", label: "Dex", icon: House },
  { to: "/favorites", label: "Favs", icon: Heart },
  { to: "/team", label: "Team", icon: UsersThree },
  { to: "/games", label: "Games", icon: GameController },
]

const MORE_ITEMS: readonly { to: string; label: string; icon: Icon }[] = [
  { to: "/compare", label: "Compare", icon: Scales },
  { to: "/stats", label: "Stats", icon: ChartBar },
  { to: "/pokedex", label: "Tracker", icon: BookBookmark },
  { to: "/movedex", label: "Moves", icon: Lightning },
  { to: "/items", label: "Items", icon: Bag },
  { to: "/natures", label: "Natures", icon: BookBookmark },
  { to: "/regions", label: "Regions", icon: Globe },
  { to: "/stat-explorer", label: "Charts", icon: ChartBar },
]

function isActive(to: string, path: string) {
  return to === "/" ? path === "/" : path.startsWith(to)
}

export function MobileNav() {
  const router = useRouterState()
  const currentPath = router.location.pathname
  const [sheetOpen, setSheetOpen] = useState(false)

  const moreIsActive = MORE_ITEMS.some((item) => isActive(item.to, currentPath))
  const colorPalette = useSettingsStore((s) => s.colorPalette)
  const glowIntensity = useSettingsStore((s) => s.glowIntensity)
  const setColorPalette = useSettingsStore((s) => s.setColorPalette)
  const setGlowIntensity = useSettingsStore((s) => s.setGlowIntensity)

  return (
    <>
      <nav aria-label="Main navigation" className="bg-background/80 backdrop-blur-xl fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 md:hidden">
        <div className="flex h-16 items-center justify-around px-1">
          {PRIMARY_ITEMS.map(({ to, label, icon: NavIcon }) => {
            const active = isActive(to, currentPath)
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-medium transition-all duration-200",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {active && (
                  <motion.div
                    layoutId="mobile-nav-pill"
                    className="absolute inset-x-1 inset-y-0 rounded-xl bg-primary/10 glow-primary"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <NavIcon
                  weight={active ? "fill" : "regular"}
                  className={cn("relative z-10 size-4", active ? "text-primary" : "text-muted-foreground")}
                />
                <span className="relative z-10">{label}</span>
              </Link>
            )
          })}

          {/* More button */}
          <button
            onClick={() => setSheetOpen(true)}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-medium transition-all duration-200",
              moreIsActive ? "text-primary" : "text-muted-foreground",
            )}
          >
            {moreIsActive && (
              <motion.div
                layoutId="mobile-nav-pill"
                className="absolute inset-x-1 inset-y-0 rounded-xl bg-primary/10"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <DotsThreeOutline
              weight={moreIsActive ? "fill" : "regular"}
              className={cn("relative z-10 size-4", moreIsActive ? "text-primary" : "text-muted-foreground")}
            />
            <span className="relative z-10">More</span>
          </button>
        </div>
      </nav>

      {/* Bottom sheet */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setSheetOpen(false)}
            />

            {/* Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
              className="fixed inset-x-0 bottom-0 z-[61] rounded-t-2xl border-t border-border/50 bg-card/95 pb-20 backdrop-blur-xl md:hidden"
            >
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <h2 className="text-sm font-semibold">More Pages</h2>
                <button
                  onClick={() => setSheetOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 px-3 py-2">
                {MORE_ITEMS.map(({ to, label, icon: ItemIcon }) => {
                  const active = isActive(to, currentPath)
                  return (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setSheetOpen(false)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-[10px] font-medium transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      )}
                    >
                      <ItemIcon
                        weight={active ? "fill" : "duotone"}
                        className="size-5"
                      />
                      {label}
                    </Link>
                  )
                })}
              </div>

              {/* Appearance settings */}
              <div className="border-t border-border/50 px-5 pt-3 pb-2">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Color Palette
                </p>
                <div className="mb-3 flex gap-2">
                  {COLOR_PALETTES.map(({ value, label, hue }) => (
                    <button
                      key={value}
                      onClick={() => setColorPalette(value)}
                      title={label}
                      className={cn(
                        "size-7 rounded-full border-2 transition-all duration-200",
                        colorPalette === value
                          ? "border-foreground scale-110 shadow-md"
                          : "border-transparent",
                      )}
                      style={{ background: `oklch(0.6 0.18 ${hue})` }}
                    />
                  ))}
                </div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Glow
                </p>
                <div className="flex gap-1">
                  {GLOW_INTENSITIES.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => setGlowIntensity(value)}
                      className={cn(
                        "flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-all duration-200",
                        glowIntensity === value
                          ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                          : "text-muted-foreground hover:bg-muted/60",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
