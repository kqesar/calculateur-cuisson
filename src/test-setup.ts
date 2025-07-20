import "@testing-library/jest-dom";
import { vi } from "vitest";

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
