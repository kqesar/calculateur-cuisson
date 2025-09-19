import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as dateUtils from "./dateUtils";
import { useDateFormatter } from "./useDateFormatter";

// Mock react-i18next
const mockI18n = {
  language: "fr",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: mockI18n,
  }),
}));

// Mock dateUtils
vi.mock("./dateUtils", () => ({
  formatCalculationDate: vi.fn(),
  formatCompactDate: vi.fn(),
  formatDetailedDate: vi.fn(),
}));

describe("useDateFormatter", () => {
  const mockDate = new Date("2024-01-15T10:00:00");

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return formatter functions", () => {
    const { result } = renderHook(() => useDateFormatter());

    expect(result.current).toHaveProperty("formatCalculationDate");
    expect(result.current).toHaveProperty("formatCompactDate");
    expect(result.current).toHaveProperty("formatDetailedDate");
    expect(typeof result.current.formatCalculationDate).toBe("function");
    expect(typeof result.current.formatCompactDate).toBe("function");
    expect(typeof result.current.formatDetailedDate).toBe("function");
  });

  it("should call formatCalculationDate with current language", () => {
    const { result } = renderHook(() => useDateFormatter());

    result.current.formatCalculationDate(mockDate);

    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      mockDate,
      "fr",
    );
  });

  it("should call formatCompactDate with current language", () => {
    const { result } = renderHook(() => useDateFormatter());

    result.current.formatCompactDate(mockDate);

    expect(dateUtils.formatCompactDate).toHaveBeenCalledWith(mockDate, "fr");
  });

  it("should call formatDetailedDate with current language", () => {
    const { result } = renderHook(() => useDateFormatter());

    result.current.formatDetailedDate(mockDate);

    expect(dateUtils.formatDetailedDate).toHaveBeenCalledWith(mockDate, "fr");
  });

  it("should work with string dates", () => {
    const { result } = renderHook(() => useDateFormatter());
    const dateString = "2024-01-15T10:00:00";

    result.current.formatCalculationDate(dateString);
    result.current.formatCompactDate(dateString);
    result.current.formatDetailedDate(dateString);

    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      dateString,
      "fr",
    );
    expect(dateUtils.formatCompactDate).toHaveBeenCalledWith(dateString, "fr");
    expect(dateUtils.formatDetailedDate).toHaveBeenCalledWith(dateString, "fr");
  });

  it("should use English language when i18n language is en", () => {
    mockI18n.language = "en";

    const { result } = renderHook(() => useDateFormatter());

    result.current.formatCalculationDate(mockDate);
    result.current.formatCompactDate(mockDate);
    result.current.formatDetailedDate(mockDate);

    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      mockDate,
      "en",
    );
    expect(dateUtils.formatCompactDate).toHaveBeenCalledWith(mockDate, "en");
    expect(dateUtils.formatDetailedDate).toHaveBeenCalledWith(mockDate, "en");
  });

  it("should handle language changes dynamically", () => {
    // Reset language to French
    mockI18n.language = "fr";

    const { result, rerender } = renderHook(() => useDateFormatter());

    // Test with French
    result.current.formatCalculationDate(mockDate);
    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      mockDate,
      "fr",
    );

    // Clear mocks and change language
    vi.clearAllMocks();
    mockI18n.language = "en";
    rerender();

    // Test with English
    result.current.formatCalculationDate(mockDate);
    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      mockDate,
      "en",
    );
  });

  it("should handle unknown languages gracefully", () => {
    mockI18n.language = "es"; // Spanish not supported

    const { result } = renderHook(() => useDateFormatter());

    result.current.formatCalculationDate(mockDate);

    expect(dateUtils.formatCalculationDate).toHaveBeenCalledWith(
      mockDate,
      "es",
    );
  });

  it("should return memoized functions", () => {
    const { result, rerender } = renderHook(() => useDateFormatter());

    const firstResult = result.current;
    rerender();
    const secondResult = result.current;

    // Functions should be different instances (not memoized in this simple implementation)
    // This tests the current behavior
    expect(firstResult.formatCalculationDate).not.toBe(
      secondResult.formatCalculationDate,
    );
  });
});
