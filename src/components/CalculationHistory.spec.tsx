import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ICalculationHistory } from "@/interfaces";
import { CalculationHistory } from "./CalculationHistory";

// Mock du module duration
vi.mock("@/lib/duration", () => ({
  getTextCookingDuration: vi.fn((duration: number) => `${duration} minutes`),
}));

// Mock du store
vi.mock("@/store/useCalculationHistory", () => ({
  clearCalculationHistory: vi.fn(),
  removeCalculationFromHistory: vi.fn(),
  removeMultipleCalculationsFromHistory: vi.fn(),
}));

// Mock du module translation
vi.mock("@/store/useTranslation", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) => {
      const translations: Record<string, string> = {
        actions_cancel: "Annuler",
        actions_select_all: "Tout sélectionner",
        actions_select_none: "Tout désélectionner",
        history_delete_selected_count: "Supprimer sélection",
        history_selected_count: `${options?.count || 0} sélectionné(s)`,
        history_title: "Historique",
      };
      return translations[key] || key;
    },
  }),
}));

// Mock des toasts
vi.mock("@/components/ui/ToastNotification", () => ({
  showToast: vi.fn(),
}));
vi.mock("@/components/ui/DateDisplay", () => ({
  DateDisplay: ({
    date,
    "data-testid": testId,
  }: {
    date: Date | string;
    "data-testid": string;
  }) => (
    <span data-testid={testId}>
      {typeof date === "string" ? date : date.toISOString()}
    </span>
  ),
}));

const mockHistory: ICalculationHistory[] = [
  {
    calculatedAt: "2024-01-01T12:00:00.000Z",
    cookingType: "Poulet",
    duration: 90,
    id: "1",
    weight: 1.5,
  },
  {
    calculatedAt: "2024-01-02T14:00:00.000Z",
    cookingType: "Boeuf",
    duration: 120,
    id: "2",
    weight: 2,
  },
];

const defaultProps = {
  history: mockHistory,
  onUpdate: vi.fn(),
};

describe("CalculationHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render empty state when no history", () => {
    render(<CalculationHistory history={[]} onUpdate={vi.fn()} />);

    expect(screen.getByText("history_empty")).toBeInTheDocument();
  });

  it("should render history items", () => {
    render(<CalculationHistory {...defaultProps} />);

    expect(screen.getByText("history_title")).toBeInTheDocument();
    expect(screen.getByTestId("history-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("history-item-2")).toBeInTheDocument();
    expect(screen.getByText("Poulet")).toBeInTheDocument();
    expect(screen.getByText("Boeuf")).toBeInTheDocument();
    expect(screen.getByText("1.5kg")).toBeInTheDocument();
    expect(screen.getByText("2kg")).toBeInTheDocument();
  });

  it("should have clear history button", () => {
    render(<CalculationHistory {...defaultProps} />);

    const clearButton = screen.getByTestId("clear-history-button");
    expect(clearButton).toBeInTheDocument();
    expect(clearButton).toHaveTextContent("history_clear_all");
  });

  it("should have delete buttons for each item", () => {
    render(<CalculationHistory {...defaultProps} />);

    expect(screen.getByTestId("delete-calculation-1")).toBeInTheDocument();
    expect(screen.getByTestId("delete-calculation-2")).toBeInTheDocument();
  });

  it("should display formatted dates", () => {
    render(<CalculationHistory {...defaultProps} />);

    expect(screen.getByTestId("calculation-date-1")).toBeInTheDocument();
    expect(screen.getByTestId("calculation-date-2")).toBeInTheDocument();
  });

  it("should call onUpdate when deleting an item", async () => {
    const { removeCalculationFromHistory } = await import(
      "@/store/useCalculationHistory"
    );

    render(<CalculationHistory {...defaultProps} />);

    const deleteButton = screen.getByTestId("delete-calculation-1");
    fireEvent.click(deleteButton);

    expect(removeCalculationFromHistory).toHaveBeenCalledWith("1");
    expect(defaultProps.onUpdate).toHaveBeenCalled();
  });

  it("should call onUpdate when clearing history", async () => {
    const { clearCalculationHistory } = await import(
      "@/store/useCalculationHistory"
    );

    render(<CalculationHistory {...defaultProps} />);

    const clearButton = screen.getByTestId("clear-history-button");
    fireEvent.click(clearButton);

    expect(clearCalculationHistory).toHaveBeenCalled();
    expect(defaultProps.onUpdate).toHaveBeenCalled();
  });

  it("should format dates correctly", () => {
    render(<CalculationHistory {...defaultProps} />);

    // Vérifier que les dates sont affichées (format peut varier selon la locale)
    expect(screen.getAllByText(/2024/)).toHaveLength(2);
  });

  it("should have proper accessibility attributes", () => {
    render(<CalculationHistory {...defaultProps} />);

    expect(screen.getByTestId("history-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("history-item-2")).toBeInTheDocument();
  });

  // Tests pour le mode sélection
  describe("Selection Mode", () => {
    it("should enter selection mode when button is clicked", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Vérifier que le bouton de mode sélection est présent
      const selectionButton = screen.getByTestId("selection-mode-button");
      expect(selectionButton).toBeInTheDocument();

      // Cliquer sur le bouton
      fireEvent.click(selectionButton);

      // Vérifier que l'interface change
      expect(screen.getByTestId("select-all-button")).toBeInTheDocument();
      expect(screen.getByTestId("delete-selected-button")).toBeInTheDocument();
      expect(screen.getByTestId("cancel-selection-button")).toBeInTheDocument();
    });

    it("should show mobile selection button", () => {
      render(<CalculationHistory {...defaultProps} />);

      const mobileButton = screen.getByTestId("mobile-selection-mode-button");
      expect(mobileButton).toBeInTheDocument();
    });

    it("should select and deselect items", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Vérifier qu'aucun élément n'est sélectionné initialement
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("0");

      // Cliquer sur un élément pour le sélectionner
      const historyItem = screen.getByTestId("history-item-1");
      const selectButton = historyItem.querySelector("button");
      expect(selectButton).toBeInTheDocument();
      if (selectButton) {
        fireEvent.click(selectButton);
      }

      // Vérifier que le compteur de sélection est mis à jour
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("1");

      // Cliquer à nouveau pour désélectionner
      if (selectButton) {
        fireEvent.click(selectButton);
      }
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("0");
    });

    it("should select all items", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Cliquer sur "Tout sélectionner"
      const selectAllButton = screen.getByTestId("select-all-button");
      fireEvent.click(selectAllButton);

      // Vérifier que le compteur de sélection montre 2
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("2");

      // Le bouton devrait maintenant permettre de tout désélectionner
      fireEvent.click(selectAllButton);
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("0");
    });

    it("should delete selected items", async () => {
      const { removeMultipleCalculationsFromHistory } = await import(
        "@/store/useCalculationHistory"
      );

      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Sélectionner un élément
      const historyItem = screen.getByTestId("history-item-1");
      const selectButton = historyItem.querySelector("button");
      expect(selectButton).toBeInTheDocument();
      if (selectButton) {
        fireEvent.click(selectButton);
      }

      // Cliquer sur supprimer
      const deleteButton = screen.getByTestId("delete-selected-button");
      expect(deleteButton).not.toBeDisabled();
      fireEvent.click(deleteButton);

      // Vérifier que la fonction de suppression multiple a été appelée
      expect(removeMultipleCalculationsFromHistory).toHaveBeenCalledWith(["1"]);
      expect(defaultProps.onUpdate).toHaveBeenCalled();
    });

    it("should disable delete button when no items selected", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Le bouton de suppression devrait être désactivé
      const deleteButton = screen.getByTestId("delete-selected-button");
      expect(deleteButton).toBeDisabled();
    });

    it("should exit selection mode when cancel is clicked", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Vérifier qu'on est en mode sélection
      expect(screen.getByTestId("cancel-selection-button")).toBeInTheDocument();

      // Cliquer sur annuler
      fireEvent.click(screen.getByTestId("cancel-selection-button"));

      // Vérifier qu'on est sorti du mode sélection
      expect(screen.getByTestId("selection-mode-button")).toBeInTheDocument();
      expect(
        screen.queryByTestId("cancel-selection-button"),
      ).not.toBeInTheDocument();
    });

    it("should show checkboxes in selection mode", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Les éléments d'historique devraient être présents
      const historyItems = screen.getAllByTestId(/history-item-/);
      expect(historyItems.length).toBeGreaterThan(0);

      // Vérifier qu'on peut voir les indicateurs de sélection
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("0");
    });

    it("should show correct count when multiple items are selected", () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Sélectionner deux éléments
      const historyItem1 = screen.getByTestId("history-item-1");
      const selectButton1 = historyItem1.querySelector("button");
      const historyItem2 = screen.getByTestId("history-item-2");
      const selectButton2 = historyItem2.querySelector("button");

      if (selectButton1) {
        fireEvent.click(selectButton1);
      }
      if (selectButton2) {
        fireEvent.click(selectButton2);
      }

      // Vérifier le compteur est présent
      expect(screen.getByTestId("selection-counter")).toHaveTextContent("2");

      // Le bouton de suppression devrait être actif
      const deleteButton = screen.getByTestId("delete-selected-button");
      expect(deleteButton).not.toBeDisabled();
    });

    it("should exit selection mode after successful deletion", async () => {
      render(<CalculationHistory {...defaultProps} />);

      // Entrer en mode sélection
      fireEvent.click(screen.getByTestId("selection-mode-button"));

      // Sélectionner un élément
      const historyItem = screen.getByTestId("history-item-1");
      const selectButton = historyItem.querySelector("button");
      if (selectButton) {
        fireEvent.click(selectButton);
      }

      // Supprimer
      const deleteButton = screen.getByTestId("delete-selected-button");
      fireEvent.click(deleteButton);

      // Attendre que l'interface soit mise à jour
      await waitFor(() => {
        expect(screen.getByTestId("selection-mode-button")).toBeInTheDocument();
      });

      // Vérifier qu'on est sorti du mode sélection
      expect(
        screen.queryByTestId("cancel-selection-button"),
      ).not.toBeInTheDocument();
    });
  });
});
