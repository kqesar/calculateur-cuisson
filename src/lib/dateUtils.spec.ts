import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  dateFromStorageString,
  dateToStorageString,
  formatCalculationDate,
  formatCompactDate,
  formatDateWithLocale,
  formatDetailedDate,
  generateTimestampId,
  getDateFnsLocale,
  useDateFnsLocale,
} from "./dateUtils";

// Mock react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "fr" },
  }),
}));

describe("dateUtils", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  describe("getDateFnsLocale", () => {
    it("returns French locale for French language", () => {
      const locale = getDateFnsLocale("fr");
      expect(locale.code).toBe("fr");
    });

    it("returns English locale for English language", () => {
      const locale = getDateFnsLocale("en");
      expect(locale.code).toBe("en-US");
    });

    it("returns French locale when no language provided and localStorage is empty", () => {
      const locale = getDateFnsLocale();
      expect(locale.code).toBe("fr");
    });

    it("uses localStorage language when no parameter provided", () => {
      localStorage.setItem("i18nextLng", "en");
      const locale = getDateFnsLocale();
      expect(locale.code).toBe("en-US");
    });

    it("returns English locale for language starting with 'en'", () => {
      const locale = getDateFnsLocale("en-US");
      expect(locale.code).toBe("en-US");
    });

    it("returns French locale for language starting with 'fr'", () => {
      const locale = getDateFnsLocale("fr-CA");
      expect(locale.code).toBe("fr");
    });

    it("returns English locale for unknown language", () => {
      const locale = getDateFnsLocale("es");
      expect(locale.code).toBe("en-US");
    });
  });

  describe("useDateFnsLocale", () => {
    it("returns locale based on i18n language", () => {
      const locale = useDateFnsLocale();
      expect(locale.code).toBe("fr");
    });
  });

  describe("formatCalculationDate", () => {
    it("formats today's date correctly in French", () => {
      const today = new Date();
      const result = formatCalculationDate(today, "fr");
      expect(result).toMatch(/^Aujourd'hui à \d{2}:\d{2}$/);
    });

    it("formats today's date correctly in English", () => {
      const today = new Date();
      const result = formatCalculationDate(today, "en");
      expect(result).toMatch(/^Today at \d{2}:\d{2}$/);
    });

    it("formats yesterday's date correctly in French", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = formatCalculationDate(yesterday, "fr");
      expect(result).toMatch(/^Hier à \d{2}:\d{2}$/);
    });

    it("formats yesterday's date correctly in English", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = formatCalculationDate(yesterday, "en");
      expect(result).toMatch(/^Yesterday at \d{2}:\d{2}$/);
    });

    it("formats date within the week as relative time", () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      const result = formatCalculationDate(threeDaysAgo, "fr");
      expect(result).toMatch(/il y a \d jours?/);
    });

    it("formats older date with full format", () => {
      const oldDate = new Date("2024-01-01T10:30:00");
      const result = formatCalculationDate(oldDate, "fr");
      expect(result).toMatch(/01\/01\/2024 à \d{2}:\d{2}/);
    });

    it("handles ISO string input", () => {
      const isoString = "2024-01-01T10:30:00.000Z";
      const result = formatCalculationDate(isoString, "fr");
      expect(result).toMatch(/01\/01\/2024 à \d{2}:\d{2}/);
    });

    it("handles invalid date string", () => {
      const result = formatCalculationDate("invalid-date", "fr");
      expect(result).toBe("Date invalide");
    });

    it("handles invalid date string in English", () => {
      const result = formatCalculationDate("invalid-date", "en");
      expect(result).toBe("Invalid date");
    });

    it("handles invalid Date object", () => {
      const invalidDate = new Date("invalid");
      const result = formatCalculationDate(invalidDate, "fr");
      expect(result).toBe("Date invalide");
    });

    it("uses default language when none provided", () => {
      const today = new Date();
      const result = formatCalculationDate(today);
      expect(result).toMatch(/^Aujourd'hui à \d{2}:\d{2}$/);
    });
  });

  describe("formatDetailedDate", () => {
    it("formats detailed date correctly in French", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDetailedDate(date, "fr");
      expect(result).toMatch(/lundi \d{2} janvier 2024 à \d{2}:\d{2}/);
    });

    it("formats detailed date correctly in English", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDetailedDate(date, "en");
      expect(result).toMatch(/Monday \d{2} January 2024 at \d{2}:\d{2}/);
    });

    it("handles ISO string input", () => {
      const isoString = "2024-01-15T14:30:00.000Z";
      const result = formatDetailedDate(isoString, "fr");
      expect(result).toMatch(/\d{2} janvier 2024 à \d{2}:\d{2}/);
    });

    it("handles invalid date", () => {
      const result = formatDetailedDate("invalid-date", "fr");
      expect(result).toBe("Date invalide");
    });

    it("handles invalid date in English", () => {
      const result = formatDetailedDate("invalid-date", "en");
      expect(result).toBe("Invalid date");
    });

    it("handles invalid Date object", () => {
      const invalidDate = new Date("invalid");
      const result = formatDetailedDate(invalidDate, "fr");
      expect(result).toBe("Date invalide");
    });

    it("uses default language when none provided", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDetailedDate(date);
      expect(result).toMatch(/\d{2} janvier 2024 à \d{2}:\d{2}/);
    });
  });

  describe("formatCompactDate", () => {
    it("formats today's date as time only", () => {
      const today = new Date();
      today.setHours(14, 30, 0, 0);
      const result = formatCompactDate(today, "fr");
      expect(result).toBe("14:30");
    });

    it("formats yesterday's date with 'Hier' in French", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(14, 30, 0, 0);
      const result = formatCompactDate(yesterday, "fr");
      expect(result).toBe("Hier 14:30");
    });

    it("formats yesterday's date with 'Yesterday' in English", () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(14, 30, 0, 0);
      const result = formatCompactDate(yesterday, "en");
      expect(result).toBe("Yesterday 14:30");
    });

    it("formats older date with day/month format", () => {
      const oldDate = new Date("2024-01-15T14:30:00");
      const result = formatCompactDate(oldDate, "fr");
      expect(result).toMatch(/15\/01 \d{2}:\d{2}/);
    });

    it("handles ISO string input", () => {
      const isoString = "2024-01-15T14:30:00.000Z";
      const result = formatCompactDate(isoString, "fr");
      expect(result).toMatch(/15\/01 \d{2}:\d{2}/);
    });

    it("handles invalid date", () => {
      const result = formatCompactDate("invalid-date", "fr");
      expect(result).toBe("N/A");
    });

    it("handles invalid Date object", () => {
      const invalidDate = new Date("invalid");
      const result = formatCompactDate(invalidDate, "fr");
      expect(result).toBe("N/A");
    });

    it("uses default language when none provided", () => {
      const today = new Date();
      today.setHours(14, 30, 0, 0);
      const result = formatCompactDate(today);
      expect(result).toBe("14:30");
    });
  });

  describe("formatDateWithLocale", () => {
    it("formats date with default pattern", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDateWithLocale(date, undefined, "fr");
      expect(result).toMatch(/15\/01\/2024 \d{2}:\d{2}/);
    });

    it("formats date with custom pattern", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDateWithLocale(date, "yyyy-MM-dd", "fr");
      expect(result).toBe("2024-01-15");
    });

    it("handles ISO string input", () => {
      const isoString = "2024-01-15T14:30:00.000Z";
      const result = formatDateWithLocale(isoString, "yyyy-MM-dd", "fr");
      expect(result).toBe("2024-01-15");
    });

    it("handles invalid date", () => {
      const result = formatDateWithLocale("invalid-date", "yyyy-MM-dd", "fr");
      expect(result).toBe("Date invalide");
    });

    it("handles invalid date in English", () => {
      const result = formatDateWithLocale("invalid-date", "yyyy-MM-dd", "en");
      expect(result).toBe("Invalid date");
    });

    it("handles invalid Date object", () => {
      const invalidDate = new Date("invalid");
      const result = formatDateWithLocale(invalidDate, "yyyy-MM-dd", "fr");
      expect(result).toBe("Date invalide");
    });

    it("uses default language when none provided", () => {
      const date = new Date("2024-01-15T14:30:00");
      const result = formatDateWithLocale(date, "yyyy-MM-dd");
      expect(result).toBe("2024-01-15");
    });
  });

  describe("dateToStorageString", () => {
    it("converts Date to ISO string", () => {
      const date = new Date("2024-01-15T14:30:00.000Z");
      const result = dateToStorageString(date);
      expect(result).toBe("2024-01-15T14:30:00.000Z");
    });
  });

  describe("dateFromStorageString", () => {
    it("converts ISO string to Date", () => {
      const isoString = "2024-01-15T14:30:00.000Z";
      const result = dateFromStorageString(isoString);
      expect(result).toBeInstanceOf(Date);
      expect(result.getTime()).toBe(new Date(isoString).getTime());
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

    it("generates IDs with correct format", () => {
      const id = generateTimestampId();
      expect(id).toMatch(/^\d+-[a-z0-9]{9}$/);
    });

    it("includes timestamp in the ID", () => {
      const beforeTime = Date.now();
      const id = generateTimestampId();
      const afterTime = Date.now();

      const timestamp = parseInt(id.split("-")[0], 10);
      expect(timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(timestamp).toBeLessThanOrEqual(afterTime);
    });
  });
});
