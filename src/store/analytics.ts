import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AnalyticsState {
  viewCounts: Record<number, number>;
  recordView: (id: number) => void;
  getMostViewed: (limit: number) => { id: number; count: number }[];
}

export const useAnalyticsStore = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      viewCounts: {},
      recordView: (id: number) => {
        const { viewCounts } = get();
        set({
          viewCounts: {
            ...viewCounts,
            [id]: (viewCounts[id] ?? 0) + 1,
          },
        });
      },
      getMostViewed: (limit: number) => {
        const { viewCounts } = get();
        return Object.entries(viewCounts)
          .map(([id, count]) => ({ id: Number(id), count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, limit);
      },
    }),
    { name: "pokeindex-analytics" },
  ),
);
