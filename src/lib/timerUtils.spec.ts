import { describe, expect, it } from "vitest";
import {
  formatTime,
  formatTimeCompact,
  formatTimeReadable,
  getProgressColor,
  getTimeColor,
  parseTimeToSeconds,
} from "./timerUtils";

describe("timerUtils", () => {
  describe("formatTime", () => {
    it("should format seconds correctly", () => {
      expect(formatTime(45)).toBe("00:45");
      expect(formatTime(0)).toBe("00:00");
      expect(formatTime(5)).toBe("00:05");
    });

    it("should format minutes correctly", () => {
      expect(formatTime(60)).toBe("01:00");
      expect(formatTime(125)).toBe("02:05");
      expect(formatTime(599)).toBe("09:59");
    });

    it("should format hours correctly", () => {
      expect(formatTime(3600)).toBe("01:00:00");
      expect(formatTime(3665)).toBe("01:01:05");
      expect(formatTime(7200)).toBe("02:00:00");
    });

    it("should handle large numbers", () => {
      expect(formatTime(36000)).toBe("10:00:00");
      expect(formatTime(90061)).toBe("25:01:01");
    });
  });

  describe("formatTimeCompact", () => {
    it("should format time in compact MM:SS format", () => {
      expect(formatTimeCompact(45)).toBe("0:45");
      expect(formatTimeCompact(60)).toBe("1:00");
      expect(formatTimeCompact(125)).toBe("2:05");
      expect(formatTimeCompact(3665)).toBe("61:05");
    });

    it("should handle zero and small values", () => {
      expect(formatTimeCompact(0)).toBe("0:00");
      expect(formatTimeCompact(5)).toBe("0:05");
    });
  });

  describe("formatTimeReadable", () => {
    it("should format seconds only", () => {
      expect(formatTimeReadable(0)).toBe("0s");
      expect(formatTimeReadable(45)).toBe("45s");
    });

    it("should format minutes and seconds", () => {
      expect(formatTimeReadable(60)).toBe("1min");
      expect(formatTimeReadable(65)).toBe("1min 5s");
      expect(formatTimeReadable(125)).toBe("2min 5s");
    });

    it("should format hours, minutes and seconds", () => {
      expect(formatTimeReadable(3600)).toBe("1h");
      expect(formatTimeReadable(3660)).toBe("1h 1min");
      expect(formatTimeReadable(3665)).toBe("1h 1min 5s");
      expect(formatTimeReadable(7325)).toBe("2h 2min 5s");
    });

    it("should skip zero components", () => {
      expect(formatTimeReadable(3600)).toBe("1h");
      expect(formatTimeReadable(60)).toBe("1min");
      expect(formatTimeReadable(3605)).toBe("1h 5s");
    });
  });

  describe("parseTimeToSeconds", () => {
    it("should parse MM:SS format", () => {
      expect(parseTimeToSeconds("01:30")).toBe(90);
      expect(parseTimeToSeconds("05:45")).toBe(345);
      expect(parseTimeToSeconds("00:30")).toBe(30);
    });

    it("should parse HH:MM:SS format", () => {
      expect(parseTimeToSeconds("01:30:45")).toBe(5445);
      expect(parseTimeToSeconds("02:15:30")).toBe(8130);
      expect(parseTimeToSeconds("00:05:30")).toBe(330);
    });

    it("should handle invalid formats", () => {
      expect(parseTimeToSeconds("invalid")).toBe(0);
      expect(parseTimeToSeconds("1")).toBe(0);
      expect(parseTimeToSeconds("")).toBe(0);
    });

    it("should handle edge cases", () => {
      expect(parseTimeToSeconds("00:00")).toBe(0);
      expect(parseTimeToSeconds("00:00:00")).toBe(0);
    });
  });

  describe("getTimeColor", () => {
    it("should return green for plenty of time", () => {
      expect(getTimeColor(60, 100)).toBe("text-green-600"); // 60%
      expect(getTimeColor(80, 100)).toBe("text-green-600"); // 80%
    });

    it("should return orange for moderate time", () => {
      expect(getTimeColor(30, 100)).toBe("text-orange-500"); // 30%
      expect(getTimeColor(50, 100)).toBe("text-orange-500"); // 50%
    });

    it("should return red for low time", () => {
      expect(getTimeColor(10, 100)).toBe("text-red-500"); // 10%
      expect(getTimeColor(20, 100)).toBe("text-red-500"); // 20%
    });

    it("should return pulsing red for very low time", () => {
      expect(getTimeColor(3, 100)).toBe("text-red-700 animate-pulse"); // 3%
      expect(getTimeColor(1, 100)).toBe("text-red-700 animate-pulse"); // 1%
    });

    it("should handle edge cases", () => {
      expect(getTimeColor(0, 100)).toBe("text-red-700 animate-pulse");
      expect(getTimeColor(100, 100)).toBe("text-green-600");
    });
  });

  describe("getProgressColor", () => {
    it("should return green for plenty of time", () => {
      expect(getProgressColor(60, 100)).toBe("bg-green-500");
      expect(getProgressColor(80, 100)).toBe("bg-green-500");
    });

    it("should return orange for moderate time", () => {
      expect(getProgressColor(30, 100)).toBe("bg-orange-500");
      expect(getProgressColor(50, 100)).toBe("bg-orange-500");
    });

    it("should return red for low time", () => {
      expect(getProgressColor(10, 100)).toBe("bg-red-500");
      expect(getProgressColor(1, 100)).toBe("bg-red-500");
    });

    it("should handle edge cases", () => {
      expect(getProgressColor(0, 100)).toBe("bg-red-500");
      expect(getProgressColor(100, 100)).toBe("bg-green-500");
    });
  });
});
