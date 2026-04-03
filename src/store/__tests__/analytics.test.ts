import { useAnalyticsStore } from "@/store/analytics";

const initialState = useAnalyticsStore.getState();

describe("useAnalyticsStore", () => {
  beforeEach(() => {
    useAnalyticsStore.setState(initialState, true);
  });

  describe("recordView", () => {
    it("creates a new entry with count 1", () => {
      useAnalyticsStore.getState().recordView(25);
      expect(useAnalyticsStore.getState().viewCounts[25]).toBe(1);
    });

    it("increments count for existing entry", () => {
      useAnalyticsStore.getState().recordView(25);
      useAnalyticsStore.getState().recordView(25);
      useAnalyticsStore.getState().recordView(25);
      expect(useAnalyticsStore.getState().viewCounts[25]).toBe(3);
    });

    it("tracks multiple pokemon independently", () => {
      useAnalyticsStore.getState().recordView(25);
      useAnalyticsStore.getState().recordView(1);
      useAnalyticsStore.getState().recordView(25);
      expect(useAnalyticsStore.getState().viewCounts[25]).toBe(2);
      expect(useAnalyticsStore.getState().viewCounts[1]).toBe(1);
    });
  });

  describe("getMostViewed", () => {
    it("returns results sorted by count descending", () => {
      useAnalyticsStore.setState({
        viewCounts: { 25: 5, 1: 10, 150: 3 },
      });
      const result = useAnalyticsStore.getState().getMostViewed(10);
      expect(result).toEqual([
        { id: 1, count: 10 },
        { id: 25, count: 5 },
        { id: 150, count: 3 },
      ]);
    });

    it("respects the limit parameter", () => {
      useAnalyticsStore.setState({
        viewCounts: { 25: 5, 1: 10, 150: 3, 6: 7 },
      });
      const result = useAnalyticsStore.getState().getMostViewed(2);
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 1, count: 10 });
      expect(result[1]).toEqual({ id: 6, count: 7 });
    });

    it("returns empty array when no views recorded", () => {
      const result = useAnalyticsStore.getState().getMostViewed(5);
      expect(result).toEqual([]);
    });
  });
});
