import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";

// Mock des modules
vi.mock("./lib/storageSync", () => ({
  initializeStorageSync: vi.fn().mockResolvedValue(undefined),
}));

// Mock des pages
vi.mock("./pages/CalculatorView", () => ({
  CalculatorView: () => (
    <div data-testid="calculator-view">Calculator View</div>
  ),
}));

vi.mock("./pages/QuickCalculatorView", () => ({
  QuickCalculatorView: () => (
    <div data-testid="quick-calculator-view">Quick Calculator View</div>
  ),
}));

vi.mock("./components/LanguageSelector", () => ({
  LanguageSelector: () => (
    <div data-testid="language-selector">Language Selector</div>
  ),
}));

// Mock de react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        navigation_cooking_calculator: "Cooking Calculator",
        navigation_quick_calc: "Quick Calc",
      };
      return translations[key] || key;
    },
  }),
}));

const renderApp = async () => {
  let result: ReturnType<typeof render>;
  await act(async () => {
    result = render(<App />);
  });
  return result!;
};

describe("App", () => {
  it("should render app header with navigation", async () => {
    await renderApp();

    expect(screen.getByText("Calculateur cuisine")).toBeDefined();
    expect(screen.getByText("Cooking Calculator")).toBeDefined();
    expect(screen.getByText("Quick Calc")).toBeDefined();
  });

  it("should show cooking calculator by default", async () => {
    await renderApp();

    expect(await screen.findByTestId("calculator-view")).toBeDefined();
    expect(screen.queryByTestId("quick-calculator-view")).toBeNull();
  });

  it("should switch to quick calculator when button is clicked", async () => {
    await renderApp();

    const quickCalcButton = screen
      .getByText("Quick Calc")
      .closest("button") as HTMLElement;
    fireEvent.click(quickCalcButton);

    expect(await screen.findByTestId("quick-calculator-view")).toBeDefined();
    expect(screen.queryByTestId("calculator-view")).toBeNull();
  });

  it("should switch back to cooking calculator", async () => {
    await renderApp();

    // Switch to quick calc first
    const quickCalcButton = screen
      .getByText("Quick Calc")
      .closest("button") as HTMLElement;
    fireEvent.click(quickCalcButton);
    await screen.findByTestId("quick-calculator-view");

    // Then switch back to cooking calculator
    const cookingCalcButton = screen
      .getByText("Cooking Calculator")
      .closest("button") as HTMLElement;
    fireEvent.click(cookingCalcButton);

    expect(await screen.findByTestId("calculator-view")).toBeDefined();
    expect(screen.queryByTestId("quick-calculator-view")).toBeNull();
  });

  it("should include language selector", async () => {
    await renderApp();

    // Le sélecteur devrait être présent (peut être caché selon la taille d'écran)
    expect(screen.getAllByTestId("language-selector")).toHaveLength(2); // mobile + desktop
  });

  it("should have proper navigation roles and accessibility", async () => {
    await renderApp();

    const nav = screen.getByRole("navigation");
    expect(nav).toBeDefined();
    expect(nav.getAttribute("aria-label")).toBe("Navigation principale");

    const cookingButton = screen
      .getByText("Cooking Calculator")
      .closest("button");
    const quickButton = screen.getByText("Quick Calc").closest("button");

    // Initially cooking calculator should be current
    expect(cookingButton?.getAttribute("aria-current")).toBe("page");
    expect(quickButton?.getAttribute("aria-current")).toBeNull();
  });

  it("should update aria-current when navigation changes", async () => {
    await renderApp();

    const cookingButton = screen
      .getByText("Cooking Calculator")
      .closest("button");
    const quickButton = screen.getByText("Quick Calc").closest("button");

    // Click quick calc
    if (quickButton) fireEvent.click(quickButton);

    // Check aria-current updated
    expect(cookingButton?.getAttribute("aria-current")).toBeNull();
    expect(quickButton?.getAttribute("aria-current")).toBe("page");
  });

  it("should have responsive language selector layout", async () => {
    await renderApp();

    // Vérifier que le sélecteur de langue apparaît deux fois (mobile + desktop)
    const languageSelectors = screen.getAllByTestId("language-selector");
    expect(languageSelectors).toHaveLength(2);

    // Chercher les containers avec les classes responsive (en remontant plus haut dans le DOM)
    const mobileContainer = languageSelectors[0].closest(".sm\\:hidden");
    const desktopContainer = languageSelectors[1].closest(".hidden.sm\\:block");

    // Vérifier que les containers responsives existent
    expect(mobileContainer).toBeTruthy();
    expect(desktopContainer).toBeTruthy();

    // Vérifier les classes
    expect(mobileContainer?.className).toContain("sm:hidden");
    expect(desktopContainer?.className).toContain("hidden");
    expect(desktopContainer?.className).toContain("sm:block");
  });
});
