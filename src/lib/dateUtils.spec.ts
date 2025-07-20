import { describe, expect, it } from "vitest";
import {
  formatCalculationDate,
  formatCompactDate,
  formatDetailedDate,
  generateTimestampId,
  getDateFnsLocale,
} from "./dateUtils";

describe("dateUtils", () => {
  describe("getDateFnsLocale", () => {
    it("returns French locale for French language", () => {
      const locale = getDateFnsLocale("fr");
      expect(locale.code).toBe("fr");
    });

    it("returns English locale for English language", () => {
      const locale = getDateFnsLocale("en");
      expect(locale.code).toBe("en-US");
    });
  });

  describe("formatCalculationDate", () => {
    it("formats date correctly for French", () => {
      const date = new Date("2024-01-01T10:30:00");
      const result = formatCalculationDate(date, "fr");
      expect(result).toMatch(/01\/01\/2024 à \d{2}:\d{2}/);
    });

    it("handles invalid date", () => {
      const result = formatCalculationDate("invalid-date", "fr");
      expect(result).toBe("Date invalide");
    });

    it("handles invalid date in English", () => {
      const result = formatCalculationDate("invalid-date", "en");
      expect(result).toBe("Invalid date");
    });
  });

  describe("formatDetailedDate", () => {
    it("formats detailed date correctly", () => {
      const date = new Date("2024-01-01T10:30:00");
      const result = formatDetailedDate(date, "fr");
      expect(result).toContain("janvier 2024");
    });
  });

  describe("formatCompactDate", () => {
    it("formats compact date correctly", () => {
      const date = new Date("2024-01-01T10:30:00");
      const result = formatCompactDate(date, "fr");
      expect(result).toMatch(/01\/01 \d{2}:\d{2}/);
    });
  });

  describe("generateTimestampId", () => {
    it("generates unique IDs", () => {
      const id1 = generateTimestampId();
      const id2 = generateTimestampId();

      expect(typeof id1).toBe("string");
      expect(typeof id2).toBe("string");
      expect(id1).not.toBe(id2);
    });
  });
});
