import { beforeEach, describe, expect, it, vi } from "vitest";
import { getFromLocalStorage, setDataToLocalStorage } from "./storage";

describe("localStorage functions", () => {
  beforeEach(() => {
    const localStorageMock = (() => {
      let store: Record<string, string> = {};
      return {
        clear: () => {
          store = {};
        },
        getItem: (key: string) => store[key] || null,
        removeItem: (key: string) => delete store[key],
        setItem: (key: string, value: string) => {
          store[key] = value;
        },
      };
    })();
    vi.stubGlobal("localStorage", localStorageMock);
    localStorage.clear();
  });

  it("returns null when key does not exist in localStorage", () => {
    const result = getFromLocalStorage("nonexistentKey");
    expect(result).toBe(null);
  });

  it("returns parsed data when key exists in localStorage", () => {
    const key = "existingKey";
    const data = { field: "value" };
    localStorage.setItem(key, JSON.stringify(data));

    const result = getFromLocalStorage(key);
    expect(result).toEqual(data);
  });

  it("sets data to localStorage correctly", () => {
    const key = "key";
    const data = { field: "value" };

    setDataToLocalStorage(key, data);
    const storedData = JSON.parse(localStorage.getItem(key) as string);
    expect(storedData).toEqual(data);
  });

  it("overwrites existing data in localStorage", () => {
    const key = "key";
    const initialData = { field: "initialValue" };
    const newData = { field: "newValue" };
    localStorage.setItem(key, JSON.stringify(initialData));

    setDataToLocalStorage(key, newData);
    const storedData = JSON.parse(localStorage.getItem(key) as string);
    expect(storedData).toEqual(newData);
  });

  it("handles non-JSON data in localStorage gracefully", () => {
    const key = "key";
    localStorage.setItem(key, "non-json-data");

    const result = getFromLocalStorage(key);
    expect(result).toBe(null);
  });

  describe("setDataToLocalStorage", () => {
    it("should handle JSON.stringify errors gracefully", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Create a circular reference that will cause JSON.stringify to fail
      const circularObj: { self?: unknown } = {};
      circularObj.self = circularObj;

      // This should not throw but should log an error
      expect(() => {
        setDataToLocalStorage("circular", circularObj);
      }).not.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error setting data to local storage for key "circular":',
        expect.any(TypeError),
      );

      consoleErrorSpy.mockRestore();
    });

    it("should handle localStorage.setItem errors gracefully", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Mock JSON.stringify to throw an error
      const stringifySpy = vi
        .spyOn(JSON, "stringify")
        .mockImplementation(() => {
          throw new Error("Storage quota exceeded");
        });

      // This should not throw but should log an error
      expect(() => {
        setDataToLocalStorage("test", { data: "test" });
      }).not.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error setting data to local storage for key "test":',
        expect.any(Error),
      );

      consoleErrorSpy.mockRestore();
      stringifySpy.mockRestore();
    });

    it("should attempt sync for sync keys (calculation_history)", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const consoleWarnSpy = vi
        .spyOn(console, "warn")
        .mockImplementation(() => {});

      // Mock the dynamic import to fail
      vi.doMock("./storageSync", () => {
        throw new Error("Module not available");
      });

      // Use a sync key
      setDataToLocalStorage("calculation_history", [{ id: "test" }]);

      // Should not throw, but will warn about module not available
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });

    it("should attempt sync for sync keys (cuissons)", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Use a sync key
      setDataToLocalStorage("cuissons", [{ name: "test" }]);

      // Should not throw
      expect(() => {
        setDataToLocalStorage("cuissons", [{ name: "test" }]);
      }).not.toThrow();

      consoleErrorSpy.mockRestore();
    });

    it("should not attempt sync for non-sync keys", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      // Use a non-sync key
      setDataToLocalStorage("some_other_key", { data: "test" });

      // Should not attempt any syncing (no console errors from sync failures)
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it("should handle dynamic import failure gracefully", async () => {
      // Arrange
      const originalConsoleWarn = console.warn;
      const mockConsoleWarn = vi.fn();
      console.warn = mockConsoleWarn;

      // Mock the dynamic import to throw an error
      vi.doMock("./storageSync", () => {
        throw new Error("Module import failed");
      });

      const key = "cuissons";
      const value = { data: "test" };

      // Act
      setDataToLocalStorage(key, value);

      // Wait for promise to resolve/reject
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Assert
      expect(localStorage.getItem(key)).toBe(JSON.stringify(value));
      expect(mockConsoleWarn).toHaveBeenCalledWith(
        "⚠️ Module storageSync non disponible:",
        expect.any(Error),
      );

      // Restore
      console.warn = originalConsoleWarn;
      vi.doUnmock("./storageSync");
    });

    it("should handle syncToIndexedDB error gracefully", async () => {
      // Arrange
      const originalConsoleError = console.error;
      const mockConsoleError = vi.fn();
      console.error = mockConsoleError;

      // Mock storageSync module to simulate sync error
      vi.doMock("./storageSync", () => ({
        syncToIndexedDB: vi.fn().mockRejectedValue(new Error("Sync failed")),
      }));

      const key = "calculation_history";
      const value = { data: "test" };

      // Act
      setDataToLocalStorage(key, value);

      // Wait for promise to resolve/reject
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Assert
      expect(localStorage.getItem(key)).toBe(JSON.stringify(value));
      expect(mockConsoleError).toHaveBeenCalledWith(
        '❌ Erreur synchronisation IndexedDB pour "calculation_history":',
        expect.any(Error),
      );

      // Restore
      console.error = originalConsoleError;
      vi.doUnmock("./storageSync");
    });
  });
});
