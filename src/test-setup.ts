import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";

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
  value: {
    permission: "granted",
    requestPermission: vi.fn().mockResolvedValue("granted"),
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

const createStorageMock = () => {
  let store: Record<string, string> = {};
  return {
    clear: vi.fn(() => {
      store = {};
    }),
    getItem: vi.fn((key: string) => store[key] ?? null),
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    get length() {
      return Object.keys(store).length;
    },
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
  };
};

const localStorageMock = createStorageMock();
const sessionStorageMock = createStorageMock();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
  writable: true,
});
vi.stubGlobal("localStorage", localStorageMock);

Object.defineProperty(window, "sessionStorage", {
  value: sessionStorageMock,
  writable: true,
});
vi.stubGlobal("sessionStorage", sessionStorageMock);

beforeEach(() => {
  localStorageMock.clear();
  sessionStorageMock.clear();
});
