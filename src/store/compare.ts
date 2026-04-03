import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CompareState {
  slots: [number | null, number | null];
  add: (id: number) => void;
  remove: (slot: 0 | 1) => void;
  clear: () => void;
  isInCompare: (id: number) => boolean;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      slots: [null, null] as [number | null, number | null],
      add: (id: number) => {
        const { slots } = get();
        if (slots[0] === id || slots[1] === id) return;
        if (slots[0] === null) {
          set({ slots: [id, slots[1]] });
        } else if (slots[1] === null) {
          set({ slots: [slots[0], id] });
        } else {
          set({ slots: [slots[0], id] });
        }
      },
      remove: (slot: 0 | 1) => {
        const { slots } = get();
        const updated: [number | null, number | null] = [slots[0], slots[1]];
        updated[slot] = null;
        set({ slots: updated });
      },
      clear: () => set({ slots: [null, null] }),
      isInCompare: (id: number) => {
        const { slots } = get();
        return slots[0] === id || slots[1] === id;
      },
    }),
    { name: "pokeindex-compare" },
  ),
);
