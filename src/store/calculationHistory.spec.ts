import { beforeEach, describe, expect, it, vi } from "vitest";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import {
  clearCalculationHistory,
  getCalculationHistory,
  removeCalculationFromHistory,
  removeMultipleCalculationsFromHistory,
  saveCalculationToHistory,
} from "./calculationHistory";

vi.mock("@/lib/storage", () => ({
  getFromLocalStorage: vi.fn(),
  setDataToLocalStorage: vi.fn(),
}));

describe("calculationHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getCalculationHistory", () => {
    it("returns calculation history from localStorage if data exists", () => {
      const mockData = [
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Poulet",
          duration: 90,
          id: "1",
          weight: 1.5,
        },
      ];
      vi.mocked(getFromLocalStorage).mockReturnValue(mockData);

      const result = getCalculationHistory();
      expect(result).toEqual(mockData);
      expect(getFromLocalStorage).toHaveBeenCalledWith("calculation_history");
    });

    it("returns empty array if no data exists", () => {
      vi.mocked(getFromLocalStorage).mockReturnValue(null);

      const result = getCalculationHistory();
      expect(result).toEqual([]);
    });
  });

  describe("saveCalculationToHistory", () => {
    it("saves a new calculation to history", () => {
      const existingHistory = [
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Boeuf",
          duration: 120,
          id: "1",
          weight: 2,
        },
      ];
      vi.mocked(getFromLocalStorage).mockReturnValue(existingHistory);

      saveCalculationToHistory("Poulet", 1.5, 90);

      expect(setDataToLocalStorage).toHaveBeenCalled();
      const [key, data] = vi.mocked(setDataToLocalStorage).mock.calls[0];
      expect(key).toBe("calculation_history");
      expect(Array.isArray(data)).toBe(true);
      expect(data as Array<unknown>).toHaveLength(2);
      expect((data as Array<unknown>)[0]).toEqual(
        expect.objectContaining({
          cookingType: "Poulet",
          duration: 90,
          weight: 1.5,
        }),
      );
    });

    it("limits history to 50 items", () => {
      const existingHistory = Array.from({ length: 50 }, (_, i) => ({
        calculatedAt: "2024-01-01T00:00:00.000Z",
        cookingType: "Test",
        duration: 60,
        id: `${i}`,
        weight: 1,
      }));
      vi.mocked(getFromLocalStorage).mockReturnValue(existingHistory);

      saveCalculationToHistory("New", 1, 60);

      const [, data] = vi.mocked(setDataToLocalStorage).mock.calls[0];
      expect(Array.isArray(data)).toBe(true);
      expect(data as Array<unknown>).toHaveLength(50);
    });
  });

  describe("removeCalculationFromHistory", () => {
    it("removes calculation by id", () => {
      const existingHistory = [
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Poulet",
          duration: 90,
          id: "1",
          weight: 1.5,
        },
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Boeuf",
          duration: 120,
          id: "2",
          weight: 2,
        },
      ];
      vi.mocked(getFromLocalStorage).mockReturnValue(existingHistory);

      removeCalculationFromHistory("1");

      const [key, data] = vi.mocked(setDataToLocalStorage).mock.calls[0];
      expect(key).toBe("calculation_history");
      expect(Array.isArray(data)).toBe(true);
      expect(data as Array<unknown>).toHaveLength(1);
      expect((data as Array<{ id: string }>)[0].id).toBe("2");
    });
  });

  describe("removeMultipleCalculationsFromHistory", () => {
    it("removes multiple calculations by their ids", () => {
      const existingHistory = [
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Poulet",
          duration: 90,
          id: "1",
          weight: 1.5,
        },
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Boeuf",
          duration: 120,
          id: "2",
          weight: 2,
        },
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Porc",
          duration: 60,
          id: "3",
          weight: 1,
        },
      ];
      vi.mocked(getFromLocalStorage).mockReturnValue(existingHistory);

      removeMultipleCalculationsFromHistory(["1", "3"]);

      const [key, data] = vi.mocked(setDataToLocalStorage).mock.calls[0];
      expect(key).toBe("calculation_history");
      expect(data as Array<{ id: string }>).toEqual([
        {
          calculatedAt: "2024-01-01T00:00:00.000Z",
          cookingType: "Boeuf",
          duration: 120,
          id: "2",
          weight: 2,
        },
      ]);
    });
  });

  describe("clearCalculationHistory", () => {
    it("clears all calculation history", () => {
      clearCalculationHistory();

      expect(setDataToLocalStorage).toHaveBeenCalledWith(
        "calculation_history",
        [],
      );
    });
  });
});
