import { useCompareStore } from "@/store/compare";

const initialState = useCompareStore.getState();

describe("useCompareStore", () => {
  beforeEach(() => {
    useCompareStore.setState(initialState, true);
  });

  describe("add", () => {
    it("fills the first empty slot", () => {
      useCompareStore.getState().add(25);
      expect(useCompareStore.getState().slots).toEqual([25, null]);
    });

    it("fills the second slot when first is taken", () => {
      useCompareStore.setState({ slots: [25, null] });
      useCompareStore.getState().add(1);
      expect(useCompareStore.getState().slots).toEqual([25, 1]);
    });

    it("replaces slot 2 when both slots are full", () => {
      useCompareStore.setState({ slots: [25, 1] });
      useCompareStore.getState().add(150);
      expect(useCompareStore.getState().slots).toEqual([25, 150]);
    });

    it("does not add a duplicate id", () => {
      useCompareStore.setState({ slots: [25, null] });
      useCompareStore.getState().add(25);
      expect(useCompareStore.getState().slots).toEqual([25, null]);
    });
  });

  describe("remove", () => {
    it("clears slot 0", () => {
      useCompareStore.setState({ slots: [25, 1] });
      useCompareStore.getState().remove(0);
      expect(useCompareStore.getState().slots).toEqual([null, 1]);
    });

    it("clears slot 1", () => {
      useCompareStore.setState({ slots: [25, 1] });
      useCompareStore.getState().remove(1);
      expect(useCompareStore.getState().slots).toEqual([25, null]);
    });
  });

  describe("clear", () => {
    it("empties both slots", () => {
      useCompareStore.setState({ slots: [25, 1] });
      useCompareStore.getState().clear();
      expect(useCompareStore.getState().slots).toEqual([null, null]);
    });
  });

  describe("isInCompare", () => {
    it("returns true when id is in slot 0", () => {
      useCompareStore.setState({ slots: [25, null] });
      expect(useCompareStore.getState().isInCompare(25)).toBe(true);
    });

    it("returns true when id is in slot 1", () => {
      useCompareStore.setState({ slots: [null, 25] });
      expect(useCompareStore.getState().isInCompare(25)).toBe(true);
    });

    it("returns false when id is not in either slot", () => {
      useCompareStore.setState({ slots: [1, 150] });
      expect(useCompareStore.getState().isInCompare(25)).toBe(false);
    });

    it("returns false when both slots are empty", () => {
      expect(useCompareStore.getState().isInCompare(25)).toBe(false);
    });
  });
});
