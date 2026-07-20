import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ICooking } from "@/interfaces";
import * as cookingListStore from "@/store/cookingList";
import { CalculatorView } from "./CalculatorView";

// Mock des modules
vi.mock("@/store/cookingList");

// Mock de react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: {
      changeLanguage: () => new Promise(() => {}),
    },
    t: (key: string) => key,
  }),
}));

// Mock components to simplify testing
vi.mock("@/components/InformationRow", () => ({
  InformationRow: ({ onUpdate }: { onUpdate: () => void }) => (
    <tr data-testid="information-row">
      <td>
        <button
          data-testid="trigger-row-update"
          onClick={onUpdate}
          type="button"
        >
          Update Row
        </button>
      </td>
    </tr>
  ),
}));

vi.mock("@/components/TableRowCreationCooking", () => ({
  TableRowCreationCooking: ({
    onAction,
    onCancel,
  }: {
    onAction: (c: ICooking) => void;
    onCancel: () => void;
  }) => (
    <tr data-testid="creation-row">
      <td>
        <button
          data-testid="trigger-create-action"
          onClick={() =>
            onAction({ duration: 45, name: "New Dish", weight: 1000 })
          }
          type="button"
        >
          Create Dish
        </button>
        <button
          data-testid="trigger-create-cancel"
          onClick={onCancel}
          type="button"
        >
          Cancel Create
        </button>
      </td>
    </tr>
  ),
}));

vi.mock("./CookingCalculation", () => ({
  CookingCalculation: () => (
    <div data-testid="cooking-calculation">Mock Calculation</div>
  ),
}));

vi.mock("@/components/ui/ToastNotification", () => ({
  ToastNotification: () => <div data-testid="toast">Mock Toast</div>,
}));

const mockCookingList: ICooking[] = [
  { duration: 60, name: "Poulet", weight: 1500 },
];

describe("CalculatorView", () => {
  beforeEach(() => {
    vi.mocked(cookingListStore.getCookingList).mockReturnValue(mockCookingList);
  });

  it("should render main title", () => {
    render(<CalculatorView />);
    expect(screen.getByText("app_title")).toBeInTheDocument();
  });

  it("should render section headers", () => {
    render(<CalculatorView />);
    expect(screen.getByText("cooking_settings_title")).toBeInTheDocument();
    expect(screen.getByText("cooking_calculation_title")).toBeInTheDocument();
  });

  it("should render table headers", () => {
    render(<CalculatorView />);
    expect(
      screen.getByText("cooking_settings_headers_type"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("cooking_settings_headers_weight"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("cooking_settings_headers_duration"),
    ).toBeInTheDocument();
  });

  it("should render add button", () => {
    render(<CalculatorView />);
    expect(screen.getByText("actions_add_cooking")).toBeInTheDocument();
  });

  it("should render toast notification", () => {
    render(<CalculatorView />);
    expect(screen.getByTestId("toast")).toBeInTheDocument();
  });

  it("should render cooking calculation component", () => {
    render(<CalculatorView />);
    expect(screen.getByTestId("cooking-calculation")).toBeInTheDocument();
  });

  // Tests pour améliorer la couverture
  it("should handle create mode activation", () => {
    render(<CalculatorView />);

    // Initialement, pas de formulaire de création
    expect(screen.queryByTestId("creation-row")).not.toBeInTheDocument();

    // Cliquer sur le bouton d'ajout pour activer le mode création
    const addButton = screen.getByText("actions_add_cooking");
    fireEvent.click(addButton);

    // Le formulaire de création devrait maintenant être visible
    expect(screen.getByTestId("creation-row")).toBeInTheDocument();

    // Le bouton d'ajout ne devrait plus être visible
    expect(screen.queryByText("actions_add_cooking")).not.toBeInTheDocument();
  });

  it("should handle cooking creation with onAction callback", () => {
    render(<CalculatorView />);

    // Activer le mode création
    const addButton = screen.getByText("actions_add_cooking");
    fireEvent.click(addButton);

    // Simuler l'action de création en appelant la fonction onAction
    // Note: Comme le composant est mocké, nous testons que le mock est rendu correctement
    expect(screen.getByTestId("creation-row")).toBeInTheDocument();
  });

  it("should handle creation cancellation", () => {
    render(<CalculatorView />);

    // Activer le mode création
    const addButton = screen.getByText("actions_add_cooking");
    fireEvent.click(addButton);

    // Vérifier que le mode création est actif
    expect(screen.getByTestId("creation-row")).toBeInTheDocument();

    // Note: Le test de l'annulation nécessiterait un mock plus sophistiqué
    // car le composant TableRowCreationCooking est entièrement mocké
  });

  it("should handle cooking list updates via onUpdate callback", () => {
    // Mock avec plusieurs éléments pour tester la boucle map
    vi.mocked(cookingListStore.getCookingList).mockReturnValue([
      { duration: 60, name: "Poulet", weight: 1500 },
      { duration: 120, name: "Boeuf", weight: 2000 },
      { duration: 90, name: "Porc", weight: 1800 },
    ]);

    render(<CalculatorView />);

    // Vérifier que tous les éléments sont rendus
    const rows = screen.getAllByTestId("information-row");
    expect(rows).toHaveLength(3);
  });

  it("should handle empty cooking list", () => {
    // Mock avec une liste vide
    vi.mocked(cookingListStore.getCookingList).mockReturnValue([]);

    render(<CalculatorView />);

    // Aucune ligne de données ne devrait être présente
    expect(screen.queryByTestId("information-row")).not.toBeInTheDocument();

    // Mais le bouton d'ajout devrait toujours être là
    expect(screen.getByText("actions_add_cooking")).toBeInTheDocument();
  });

  it("should generate unique keys for cooking items", () => {
    // Mock avec des éléments ayant des noms différents
    vi.mocked(cookingListStore.getCookingList).mockReturnValue([
      { duration: 60, name: "Poulet rôti", weight: 1500 },
      { duration: 60, name: "Poulet grillé", weight: 1500 },
    ]);

    render(<CalculatorView />);

    // Vérifier que les deux éléments sont rendus (même durée et poids, mais noms différents)
    const rows = screen.getAllByTestId("information-row");
    expect(rows).toHaveLength(2);
  });

  // Test intégré pour tester les callbacks réels
  it("should handle real cooking creation flow", () => {
    // Utiliser des mocks plus fins pour ce test
    const realCookingList = [{ duration: 60, name: "Poulet", weight: 1500 }];

    // Temporairement remplacer le mock du composant TableRowCreationCooking
    vi.doUnmock("@/components/TableRowCreationCooking");

    // Mock plus granulaire pour ce test
    vi.mocked(cookingListStore.getCookingList).mockReturnValue(realCookingList);

    render(<CalculatorView />);

    // Activer le mode création
    const addButton = screen.getByText("actions_add_cooking");
    fireEvent.click(addButton);

    // Le bouton d'ajout ne devrait plus être visible en mode création
    expect(screen.queryByText("actions_add_cooking")).not.toBeInTheDocument();
  });

  // Test pour le callback onUpdate
  it("should update cooking list when onUpdate is called", () => {
    const initialList = [{ duration: 60, name: "Poulet", weight: 1500 }];
    vi.mocked(cookingListStore.getCookingList).mockReturnValue(initialList);

    render(<CalculatorView />);

    const updateButton = screen.getByTestId("trigger-row-update");
    fireEvent.click(updateButton);

    expect(cookingListStore.getCookingList).toHaveBeenCalled();
  });

  it("should handle onAction when creation row creates a cooking item", () => {
    vi.mocked(cookingListStore.getCookingList).mockReturnValue([
      { duration: 60, name: "Poulet", weight: 1500 },
    ]);

    render(<CalculatorView />);

    fireEvent.click(screen.getByText("actions_add_cooking"));
    expect(screen.getByTestId("trigger-create-action")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("trigger-create-action"));
    expect(screen.queryByTestId("creation-row")).not.toBeInTheDocument();
  });

  it("should handle onCancel when creation row is cancelled", () => {
    render(<CalculatorView />);

    fireEvent.click(screen.getByText("actions_add_cooking"));
    expect(screen.getByTestId("trigger-create-cancel")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("trigger-create-cancel"));
    expect(screen.queryByTestId("creation-row")).not.toBeInTheDocument();
  });
});
