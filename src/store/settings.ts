import { create } from "zustand"
import { persist } from "zustand/middleware"

type ColorPalette = "default" | "fire" | "water" | "electric" | "grass" | "psychic" | "dragon"
type GlowIntensity = "none" | "light" | "medium" | "heavy"

interface SettingsState {
  useAnimatedSprites: boolean
  colorPalette: ColorPalette
  glowIntensity: GlowIntensity
  toggleAnimatedSprites: () => void
  setColorPalette: (palette: ColorPalette) => void
  setGlowIntensity: (intensity: GlowIntensity) => void
}

export type { ColorPalette, GlowIntensity }

export const COLOR_PALETTES: readonly { value: ColorPalette; label: string; hue: string }[] = [
  { value: "default", label: "Teal", hue: "165" },
  { value: "fire", label: "Fire", hue: "30" },
  { value: "water", label: "Water", hue: "240" },
  { value: "electric", label: "Electric", hue: "85" },
  { value: "grass", label: "Grass", hue: "145" },
  { value: "psychic", label: "Psychic", hue: "330" },
  { value: "dragon", label: "Dragon", hue: "285" },
] as const

export const GLOW_INTENSITIES: readonly { value: GlowIntensity; label: string }[] = [
  { value: "none", label: "None" },
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "heavy", label: "Heavy" },
] as const

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      useAnimatedSprites: false,
      colorPalette: "default",
      glowIntensity: "medium",
      toggleAnimatedSprites: () =>
        set({ useAnimatedSprites: !get().useAnimatedSprites }),
      setColorPalette: (palette) => set({ colorPalette: palette }),
      setGlowIntensity: (intensity) => set({ glowIntensity: intensity }),
    }),
    { name: "pokeindex-settings" },
  ),
)
