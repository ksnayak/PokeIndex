import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  ids: number[];
  toggle: (id: number) => void;
  isFavorite: (id: number) => boolean;
  clear: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id: number) => {
        const { ids } = get();
        set({
          ids: ids.includes(id)
            ? ids.filter((existingId) => existingId !== id)
            : [...ids, id],
        });
      },
      isFavorite: (id: number) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "pokeindex-favorites" },
  ),
);
