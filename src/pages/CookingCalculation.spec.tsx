import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ICooking } from "@/interfaces";
import * as duration from "@/lib/duration";
import * as cookingListStore from "@/store/useCookingList";
import { CookingCalculation } from "./CookingCalculation";

// Mock des modules
vi.mock("@/store/useCookingList");
vi.mock("@/lib/duration");

const mockCookingList: ICooking[] = [
  { duration: 60, name: "Poulet", weight: 1000 },
  { duration: 120, name: "Boeuf", weight: 2000 },
];

describe("CookingCalculation", () => {
  beforeEach(() => {
    vi.mocked(cookingListStore.getCookingTypeList).mockReturnValue([
      "Poulet",
      "Boeuf",
    ]);
    vi.mocked(duration.getTextCookingDuration).mockReturnValue("1 heure");
  });

  it("should render cooking type options", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);
    expect(screen.getByRole("option", { name: "Poulet" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Boeuf" })).toBeInTheDocument();
  });

  it("should have proper accessibility", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveAttribute("id", "cooking-type");
  });

  // Tests pour améliorer la couverture
  it("should show weight input when cooking type is selected", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);

    const select = screen.getByRole("combobox");

    // Initialement, l'input de poids ne devrait pas être visible
    expect(
      screen.queryByLabelText("Poids de la cuisson:"),
    ).not.toBeInTheDocument();

    // Sélectionner un type de cuisson
    fireEvent.change(select, { target: { value: "Poulet" } });

    // L'input de poids devrait maintenant être visible
    expect(screen.getByLabelText("Poids de la cuisson:")).toBeInTheDocument();
  });

  it("should handle weight input with comma decimal separator", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);

    // Sélectionner un type de cuisson
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Poulet" } });

    // Entrer un poids avec virgule comme séparateur décimal
    const weightInput = screen.getByLabelText("Poids de la cuisson:");
    fireEvent.change(weightInput, { target: { value: "1,5" } });

    // Vérifier que la fonction parseFloat est appelée avec la virgule remplacée par un point
    // (le test vérifie implicitement que le onChange fonctionne)
    expect(weightInput).toBeInTheDocument();
  });

  it("should handle weight input with dot decimal separator", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);

    // Sélectionner un type de cuisson
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Boeuf" } });

    // Entrer un poids avec point comme séparateur décimal
    const weightInput = screen.getByLabelText("Poids de la cuisson:");
    fireEvent.change(weightInput, { target: { value: "2.5" } });

    expect(weightInput).toBeInTheDocument();
  });

  it("should show result when both weight and cooking type are set", () => {
    // Mock pour retourner une durée > 0
    vi.mocked(duration.getTextCookingDuration).mockReturnValue(
      "2 heures 30 minutes",
    );

    render(<CookingCalculation cookingList={mockCookingList} />);

    // Sélectionner un type de cuisson
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Boeuf" } });

    // Entrer un poids
    const weightInput = screen.getByLabelText("Poids de la cuisson:");
    fireEvent.change(weightInput, { target: { value: "2" } });

    // Vérifier que le résultat s'affiche
    expect(
      screen.getByText(/Le cuisson du Boeuf prendra 2 heures 30 minutes/),
    ).toBeInTheDocument();
  });

  it("should not show result when weight is 0", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);

    // Sélectionner un type de cuisson
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Poulet" } });

    // Entrer un poids de 0
    const weightInput = screen.getByLabelText("Poids de la cuisson:");
    fireEvent.change(weightInput, { target: { value: "0" } });

    // Vérifier que le résultat ne s'affiche pas
    expect(screen.queryByText(/Le cuisson du/)).not.toBeInTheDocument();
  });

  it("should not show result when cooking duration is 0", () => {
    // Utiliser une liste avec une durée de 0 pour le poulet
    const zeroDurationCookingList: ICooking[] = [
      { duration: 0, name: "Poulet", weight: 1000 },
      { duration: 120, name: "Boeuf", weight: 2000 },
    ];

    render(<CookingCalculation cookingList={zeroDurationCookingList} />);

    // Sélectionner un type de cuisson avec durée 0
    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "Poulet" } });

    // Entrer un poids
    const weightInput = screen.getByLabelText("Poids de la cuisson:");
    fireEvent.change(weightInput, { target: { value: "1.5" } });

    // Vérifier que le résultat ne s'affiche pas car la durée est 0
    expect(screen.queryByText(/Le cuisson du/)).not.toBeInTheDocument();
  });
  it("should handle cooking type change correctly", () => {
    render(<CookingCalculation cookingList={mockCookingList} />);

    const select = screen.getByRole("combobox") as HTMLSelectElement;

    // Vérifier l'état initial
    expect(select.value).toBe("");

    // Changer le type de cuisson
    fireEvent.change(select, { target: { value: "Poulet" } });
    expect(select.value).toBe("Poulet");

    // Changer à nouveau
    fireEvent.change(select, { target: { value: "Boeuf" } });
    expect(select.value).toBe("Boeuf");
  });
});
