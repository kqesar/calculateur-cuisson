import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock des APIs du navigateur manquantes dans l'environnement de test
Object.defineProperty(window, "indexedDB", {
  value: {
    databases: vi.fn(),
    deleteDatabase: vi.fn(),
    open: vi.fn().mockReturnValue({
      onerror: null,
      onsuccess: null,
      result: null,
    }),
  },
});

// Mock Notification API
Object.defineProperty(window, "Notification", {
  value: class MockNotification {
    static permission = "granted";
    static requestPermission = vi.fn().mockResolvedValue("granted");
    constructor() {}
  },
});

// Mock AudioContext API
Object.defineProperty(window, "AudioContext", {
  value: class MockAudioContext {
    createOscillator = vi.fn(() => ({
      connect: vi.fn(),
      frequency: {
        setValueAtTime: vi.fn(),
        value: 0,
      },
      start: vi.fn(),
      stop: vi.fn(),
      type: "sine",
    }));
    createGain = vi.fn(() => ({
      connect: vi.fn(),
      gain: {
        linearRampToValueAtTime: vi.fn(),
        setValueAtTime: vi.fn(),
        value: 0,
      },
    }));
    destination = {};
    currentTime = 0;
    close = vi.fn();
  },
});

// Mock webkitAudioContext
Object.defineProperty(window, "webkitAudioContext", {
  value: window.AudioContext,
});

// Mock global pour react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: {
      changeLanguage: vi.fn(),
      language: "fr",
    },
    t: (key: string) => key, // Retourne simplement la clé
  }),
}));
