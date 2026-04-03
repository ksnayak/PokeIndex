import { create } from "zustand"
import { persist } from "zustand/middleware"

interface SettingsState {
  useAnimatedSprites: boolean
  toggleAnimatedSprites: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      useAnimatedSprites: false,
      toggleAnimatedSprites: () =>
        set({ useAnimatedSprites: !get().useAnimatedSprites }),
    }),
    { name: "pokeindex-settings" },
  ),
)
