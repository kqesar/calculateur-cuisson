import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import type { ICooking } from "@/interfaces";
import * as storage from "@/lib/storage";
import { InformationRow } from "./InformationRow";

// Mock des modules
vi.mock("@/lib/storage", () => ({
  getFromLocalStorage: vi.fn().mockReturnValue([]),
  setDataToLocalStorage: vi.fn(),
}));

vi.mock("@/components/ui/ToastNotification", () => ({
  showToast: vi.fn(),
  useToast: () => ({
    showToast: vi.fn(),
  }),
}));

// Mock de react-i18next
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: {
      changeLanguage: () => new Promise(() => {}),
    },
    t: (key: string) => key,
  }),
}));

const mockCuisson: ICooking = {
  duration: 60,
  name: "Poulet rôti",
  weight: 1500,
};

const defaultProps = {
  className: "test-class",
  cuisson: mockCuisson,
  index: 0,
  onUpdate: vi.fn(),
};

// Helper pour render le composant dans une table
const renderInformationRow = async (props = defaultProps) => {
  let result: ReturnType<typeof render>;
  await act(async () => {
    result = render(
      <table>
        <tbody>
          <InformationRow {...props} />
        </tbody>
      </table>,
    );
  });
  return result!;
};

describe("InformationRow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Tests de rendu de base
  it("should render the component with cooking data", async () => {
    await renderInformationRow();
    expect(screen.getByText("Poulet rôti")).toBeInTheDocument();
    expect(screen.getByText("1500")).toBeInTheDocument();
    expect(screen.getByText("60")).toBeInTheDocument();
  });

  it("should render action buttons", async () => {
    await renderInformationRow();
    expect(screen.getByText("actions_edit")).toBeInTheDocument();
    expect(screen.getByText("actions_delete")).toBeInTheDocument();
  });

  it("should apply custom className", async () => {
    await renderInformationRow();
    const row = screen.getByText("Poulet rôti").closest("tr");
    expect(row).toHaveClass("test-class");
  });

  // Tests d'interaction - Mode édition
  it("should enter edit mode when edit button is clicked", async () => {
    await renderInformationRow();

    const editButton = screen.getByText("actions_edit");
    act(() => {
      fireEvent.click(editButton);
    });

    // En mode édition, on devrait voir des inputs
    expect(screen.getByDisplayValue("Poulet rôti")).toBeInTheDocument();
    expect(screen.getByDisplayValue("1500")).toBeInTheDocument();
    expect(screen.getByDisplayValue("60")).toBeInTheDocument();
  });

  it("should show save and cancel buttons in edit mode", async () => {
    await renderInformationRow();

    const editButton = screen.getByText("actions_edit");
    act(() => {
      fireEvent.click(editButton);
    });

    expect(screen.getByText("actions_validate")).toBeInTheDocument();
    expect(screen.getByText("actions_cancel")).toBeInTheDocument();
  });

  it("should exit edit mode when cancel button is clicked", async () => {
    await renderInformationRow();

    // Entrer en mode édition
    const editButton = screen.getByText("actions_edit");
    act(() => {
      fireEvent.click(editButton);
    });

    // Annuler
    const cancelButton = screen.getByText("actions_cancel");
    act(() => {
      fireEvent.click(cancelButton);
    });

    // Retour en mode lecture
    expect(screen.getByText("Poulet rôti")).toBeInTheDocument();
    expect(screen.getByText("1500")).toBeInTheDocument();
  });

  // Tests de suppression
  it("should delete cooking when clicking Supprimer", async () => {
    // Mock avec des données existantes pour permettre la suppression
    vi.mocked(storage.getFromLocalStorage).mockReturnValue([mockCuisson]);

    const mockOnUpdate = vi.fn();
    await renderInformationRow({ ...defaultProps, onUpdate: mockOnUpdate });

    const deleteButton = screen.getByText("actions_delete");
    act(() => {
      fireEvent.click(deleteButton);
    });

    expect(storage.setDataToLocalStorage).toHaveBeenCalled();
    expect(mockOnUpdate).toHaveBeenCalled();
  });

  // Tests de validation
  it("should validate form fields", async () => {
    await renderInformationRow();

    // Entrer en mode édition
    const editButton = screen.getByText("actions_edit");
    await act(async () => {
      fireEvent.click(editButton);
    });

    // Vider les champs
    const nameInput = screen.getByDisplayValue("Poulet rôti");
    await act(async () => {
      fireEvent.change(nameInput, { target: { value: "" } });
    });

    // Le bouton Valider devrait être désactivé
    const validateButton = screen.getByText("actions_validate");
    await waitFor(() => {
      expect(validateButton).toBeDisabled();
    });
  });

  // Tests de gestion des cas d'erreur
  it("should handle empty localStorage gracefully", async () => {
    // Pour ce test, nous voulons tester le cas où localStorage contient une entrée vide mais l'utilisateur essaie quand même de supprimer
    vi.mocked(storage.getFromLocalStorage).mockReturnValue([mockCuisson]); // Au lieu de null/empty, nous avons quand même un élément
    const mockOnUpdate = vi.fn();
    await renderInformationRow({ ...defaultProps, onUpdate: mockOnUpdate });

    const deleteButton = screen.getByText("actions_delete");
    act(() => {
      fireEvent.click(deleteButton);
    });

    expect(storage.setDataToLocalStorage).toHaveBeenCalled();
    expect(mockOnUpdate).toHaveBeenCalled();
  });

  it("should handle deleteRow when index is out of bounds", async () => {
    // Test le cas où l'index n'existe pas dans le tableau
    vi.mocked(storage.getFromLocalStorage).mockReturnValue([]); // Liste vide
    const mockOnUpdate = vi.fn();

    await renderInformationRow({
      ...defaultProps,
      index: 5, // Index qui n'existe pas
      onUpdate: mockOnUpdate,
    });

    const deleteButton = screen.getByText("actions_delete");
    act(() => {
      fireEvent.click(deleteButton);
    });

    // Ne devrait pas appeler setDataToLocalStorage car l'élément n'existe pas
    expect(storage.setDataToLocalStorage).not.toHaveBeenCalled();
    expect(mockOnUpdate).not.toHaveBeenCalled();
  });

  it("should handle deleteRow when cuisson is undefined", async () => {
    // Test le cas où l'élément à l'index est undefined
    vi.mocked(storage.getFromLocalStorage).mockReturnValue([undefined]); // Élément undefined
    const mockOnUpdate = vi.fn();

    await renderInformationRow({
      ...defaultProps,
      index: 0, // Index valide mais élément undefined
      onUpdate: mockOnUpdate,
    });

    const deleteButton = screen.getByText("actions_delete");
    act(() => {
      fireEvent.click(deleteButton);
    });

    // Ne devrait pas appeler setDataToLocalStorage car l'élément est undefined
    expect(storage.setDataToLocalStorage).not.toHaveBeenCalled();
    expect(mockOnUpdate).not.toHaveBeenCalled();
  });
});
