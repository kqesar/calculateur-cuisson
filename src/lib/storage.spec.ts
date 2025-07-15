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
  });
});
