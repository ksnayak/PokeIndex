import { useState, useRef } from "react"

import { Palette } from "@phosphor-icons/react"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import {
  COLOR_PALETTES,
  GLOW_INTENSITIES,
  useSettingsStore,
} from "@/store/settings"

export function AppearancePopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const colorPalette = useSettingsStore((s) => s.colorPalette)
  const glowIntensity = useSettingsStore((s) => s.glowIntensity)
  const setColorPalette = useSettingsStore((s) => s.setColorPalette)
  const setGlowIntensity = useSettingsStore((s) => s.setGlowIntensity)

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onClick={() => setOpen((p) => !p)}
        aria-label="Appearance settings"
        title="Appearance"
        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-muted/50"
      >
        <Palette weight="bold" className="size-4" />
        <span className="hidden lg:inline">Theme</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-xl border border-border/50 bg-card/95 p-3 shadow-xl backdrop-blur-xl"
          >
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Color Palette
            </p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {COLOR_PALETTES.map(({ value, label, hue }) => (
                <button
                  key={value}
                  onClick={() => setColorPalette(value)}
                  title={label}
                  className={cn(
                    "size-7 rounded-full border-2 transition-all duration-200",
                    colorPalette === value
                      ? "border-foreground scale-110 shadow-md"
                      : "border-transparent hover:scale-105 hover:border-border",
                  )}
                  style={{
                    background: `oklch(0.6 0.18 ${hue})`,
                  }}
                />
              ))}
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Glow Intensity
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
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
