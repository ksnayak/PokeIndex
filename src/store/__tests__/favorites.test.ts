import { useFavoritesStore } from "@/store/favorites";

const initialState = useFavoritesStore.getState();

describe("useFavoritesStore", () => {
  beforeEach(() => {
    useFavoritesStore.setState(initialState, true);
  });

  describe("toggle", () => {
    it("adds a pokemon id when not present", () => {
      useFavoritesStore.getState().toggle(25);
      expect(useFavoritesStore.getState().ids).toEqual([25]);
    });

    it("removes a pokemon id when already present", () => {
      useFavoritesStore.setState({ ids: [25] });
      useFavoritesStore.getState().toggle(25);
      expect(useFavoritesStore.getState().ids).toEqual([]);
    });

    it("toggling the same id twice returns to empty", () => {
      useFavoritesStore.getState().toggle(25);
      useFavoritesStore.getState().toggle(25);
      expect(useFavoritesStore.getState().ids).toEqual([]);
    });

    it("adds multiple different ids", () => {
      useFavoritesStore.getState().toggle(25);
      useFavoritesStore.getState().toggle(1);
      useFavoritesStore.getState().toggle(150);
      expect(useFavoritesStore.getState().ids).toEqual([25, 1, 150]);
    });
  });

  describe("isFavorite", () => {
    it("returns true when id is in favorites", () => {
      useFavoritesStore.setState({ ids: [25, 1] });
      expect(useFavoritesStore.getState().isFavorite(25)).toBe(true);
    });

    it("returns false when id is not in favorites", () => {
      useFavoritesStore.setState({ ids: [25] });
      expect(useFavoritesStore.getState().isFavorite(1)).toBe(false);
    });

    it("returns false when favorites is empty", () => {
      expect(useFavoritesStore.getState().isFavorite(25)).toBe(false);
    });
  });

  describe("clear", () => {
    it("removes all favorites", () => {
      useFavoritesStore.setState({ ids: [25, 1, 150] });
      useFavoritesStore.getState().clear();
      expect(useFavoritesStore.getState().ids).toEqual([]);
    });
  });
});
