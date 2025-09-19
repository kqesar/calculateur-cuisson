import { describe, expect, it, vi } from "vitest";
import Messages_en from "../public/translations/Messages_en.json";
import Messages_fr from "../public/translations/Messages_fr.json";

// Mock react-i18next before importing i18n
vi.mock("react-i18next", () => ({
  initReactI18next: {
    init: vi.fn(),
    type: "3rdParty",
  },
}));

// Mock i18next
const mockI18n = {
  init: vi.fn(),
  use: vi.fn().mockReturnThis(),
};

vi.mock("i18next", () => ({
  default: mockI18n,
}));

describe("i18n configuration", () => {
  it("should have French and English translation resources", () => {
    // Test that the translation files are correctly structured
    const frKeys = Object.keys(Messages_fr);
    const enKeys = Object.keys(Messages_en);

    expect(frKeys.length).toBeGreaterThan(0);
    expect(enKeys.length).toBeGreaterThan(0);
    expect(frKeys).toContain("actions_add");
    expect(enKeys).toContain("actions_add");
  });

  it("should have correct resource structure", () => {
    expect(Messages_fr).toHaveProperty("actions_add");
    expect(Messages_en).toHaveProperty("actions_add");
    expect(typeof Messages_fr.actions_add).toBe("string");
    expect(typeof Messages_en.actions_add).toBe("string");
  });

  it("should have different translations for same keys", () => {
    expect(Messages_fr.actions_add).not.toBe(Messages_en.actions_add);
    expect(Messages_fr.actions_edit).not.toBe(Messages_en.actions_edit);
  });

  it("should have all required translation keys", () => {
    const requiredKeys = [
      "actions_add",
      "actions_edit",
      "actions_delete",
      "actions_cancel",
    ];

    requiredKeys.forEach((key) => {
      expect(Messages_fr).toHaveProperty(key);
      expect(Messages_en).toHaveProperty(key);
    });
  });

  it("should have app title in both languages", () => {
    expect(Messages_fr).toHaveProperty("app_title");
    expect(Messages_en).toHaveProperty("app_title");
    expect(Messages_fr.app_title).toBe("Calculateur cuisson");
    expect(Messages_en.app_title).toBe("Cooking Calculator");
  });

  it("should have quick calculator related translations", () => {
    const quickCalcKeys = [
      "quick_calc_title",
      "quick_calc_description",
      "quick_calc_input_a",
      "quick_calc_input_b",
    ];

    quickCalcKeys.forEach((key) => {
      expect(Messages_fr).toHaveProperty(key);
      expect(Messages_en).toHaveProperty(key);
    });
  });

  it("should have navigation related translations", () => {
    const navKeys = ["navigation_cooking_calculator", "navigation_quick_calc"];

    navKeys.forEach((key) => {
      expect(Messages_fr).toHaveProperty(key);
      expect(Messages_en).toHaveProperty(key);
    });
  });

  it("should import i18n configuration correctly", async () => {
    // Import after mocking to test initialization
    const { default: i18n } = await import("./i18n");
    expect(i18n).toBeDefined();
  });
});
