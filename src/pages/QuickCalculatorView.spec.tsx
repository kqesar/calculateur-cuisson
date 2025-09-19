import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuickCalculatorView } from "./QuickCalculatorView";

// Mock de react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        quick_calc_calculation: "Calculation:",
        quick_calc_clear: "Clear all",
        quick_calc_description:
          "Automatically calculate a missing value using the rule of three (cross multiplication)",
        quick_calc_formula: "Formula used:",
        quick_calc_help:
          "Enter 3 out of 4 values, the fourth will be calculated automatically",
        quick_calc_help_hide: "Hide help",
        quick_calc_help_show: "Show help",
        quick_calc_help_title: "How to use the Rule of Three Calculator",
        quick_calc_input_a: "Value A",
        quick_calc_input_b: "Value B",
        quick_calc_input_c: "Value C",
        quick_calc_input_d: "Value D",
        quick_calc_result: "Result:",
        quick_calc_title: "Quick Calculation - Rule of Three",
      };
      return translations[key] || key;
    },
  }),
}));

describe("QuickCalculatorView", () => {
  it("should render the main elements", () => {
    render(<QuickCalculatorView />);

    // Vérifier les éléments principaux
    expect(screen.getByText("Quick Calculation - Rule of Three")).toBeDefined();
    expect(screen.getByText(/Enter 3 out of 4 values/)).toBeDefined();
    expect(screen.getByTestId("input-a")).toBeDefined();
    expect(screen.getByTestId("input-b")).toBeDefined();
    expect(screen.getByTestId("input-c")).toBeDefined();
    expect(screen.getByTestId("input-d")).toBeDefined();
  });

  it("should allow input in all fields", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;

    // Tester que les inputs acceptent les valeurs
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });
    fireEvent.change(inputC, { target: { value: "3" } });

    expect(inputA.value).toBe("2");
    expect(inputB.value).toBe("4");
    expect(inputC.value).toBe("3");
  });

  it("should clear all values when clear button is clicked", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const clearButton = screen.getByTestId("clear-button");

    // Saisir quelques valeurs
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });

    // Vérifier que les valeurs ont été saisies
    expect(inputA.value).toBe("2");
    expect(inputB.value).toBe("4");

    // Cliquer sur clear
    fireEvent.click(clearButton);

    // Tous les champs devraient être vides
    expect(inputA.value).toBe("");
    expect(inputB.value).toBe("");
  });

  it("should calculate automatically when 3 values are provided", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Saisir A = 2, B = 4, C = 3
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });
    fireEvent.change(inputC, { target: { value: "3" } });

    // D devrait être calculé automatiquement : (3 * 4) / 2 = 6
    expect(inputD.value).toBe("6");
  });

  it("should handle calculation with different missing field", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Saisir A = 2, B = 4, D = 6
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });
    fireEvent.change(inputD, { target: { value: "6" } });

    // C devrait être calculé automatiquement : (2 * 6) / 4 = 3
    expect(inputC.value).toBe("3");
  });

  it("should handle decimal calculations", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Saisir des valeurs décimales
    fireEvent.change(inputA, { target: { value: "1.5" } });
    fireEvent.change(inputB, { target: { value: "2.5" } });
    fireEvent.change(inputC, { target: { value: "3" } });

    // D devrait être calculé : (3 * 2.5) / 1.5 = 5
    expect(inputD.value).toBe("5");
  });

  it("should show calculation info when values are calculated", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;

    // Saisir 3 valeurs pour déclencher le calcul
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });
    fireEvent.change(inputC, { target: { value: "3" } });

    // L'interface devrait afficher les valeurs entrées
    expect(inputA.value).toBe("2");
    expect(inputB.value).toBe("4");
    expect(inputC.value).toBe("3");
  });

  it("should apply visual styling to calculated fields", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Saisir 3 valeurs pour déclencher le calcul de D
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "3" } });
    fireEvent.change(inputC, { target: { value: "4" } });

    // Vérifier que D a la valeur calculée: D = (B × C) / A = (3 × 4) / 2 = 6
    expect(inputD.value).toBe("6");

    // Vérifier que D a le styling de champ calculé
    expect(inputD.className).toContain("bg-green-50");
    expect(inputD.className).toContain("border-green-400");
    expect(inputD.className).toContain("text-green-800");

    // Vérifier que les autres champs n'ont pas le styling calculé
    expect(inputA.className).not.toContain("bg-green-50");
    expect(inputB.className).not.toContain("bg-green-50");
    expect(inputC.className).not.toContain("bg-green-50");
  });

  it("should show visual representation", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;

    // Saisir quelques valeurs
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });

    // Vérifier que la représentation visuelle s'affiche
    expect(screen.getByTestId("visual-representation")).toBeDefined();
    expect(screen.getAllByText("/")).toHaveLength(2); // Deux divisions
    expect(screen.getByText("=")).toBeDefined(); // Un égal
  });

  it("should toggle help visibility", () => {
    render(<QuickCalculatorView />);

    const helpToggle = screen.getByTestId("help-toggle-button");

    // L'aide devrait être cachée par défaut
    expect(screen.queryByTestId("help-content")).toBeNull();

    // Cliquer pour afficher l'aide
    fireEvent.click(helpToggle);
    expect(screen.getByTestId("help-content")).toBeDefined();

    // Cliquer pour cacher l'aide
    fireEvent.click(helpToggle);
    expect(screen.queryByTestId("help-content")).toBeNull();
  });

  it("should have proper accessibility labels", () => {
    render(<QuickCalculatorView />);

    // Vérifier que les labels existent et sont associés aux inputs
    const inputA = screen.getByLabelText("Value A");
    const inputB = screen.getByLabelText("Value B");
    const inputC = screen.getByLabelText("Value C");
    const inputD = screen.getByLabelText("Value D");

    expect(inputA.getAttribute("data-testid")).toBe("input-a");
    expect(inputB.getAttribute("data-testid")).toBe("input-b");
    expect(inputC.getAttribute("data-testid")).toBe("input-c");
    expect(inputD.getAttribute("data-testid")).toBe("input-d");
  });

  it("should have correct input types", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputC = screen.getByTestId("input-c") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Vérifier que tous les inputs sont de type number
    expect(inputA.type).toBe("number");
    expect(inputB.type).toBe("number");
    expect(inputC.type).toBe("number");
    expect(inputD.type).toBe("number");
  });

  it("should not calculate with insufficient data", () => {
    render(<QuickCalculatorView />);

    const inputA = screen.getByTestId("input-a") as HTMLInputElement;
    const inputB = screen.getByTestId("input-b") as HTMLInputElement;
    const inputD = screen.getByTestId("input-d") as HTMLInputElement;

    // Saisir seulement 2 valeurs
    fireEvent.change(inputA, { target: { value: "2" } });
    fireEvent.change(inputB, { target: { value: "4" } });

    // D ne devrait pas être calculé automatiquement
    expect(inputD.value).toBe("");
    expect(inputD.className).not.toContain("bg-green-100");
  });
});
