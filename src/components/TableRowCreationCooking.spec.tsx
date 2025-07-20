import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as storage from "@/lib/storage";
import { TableRowCreationCooking } from "./TableRowCreationCooking";

// Mock des modules
vi.mock("@/lib/storage", () => ({
  getFromLocalStorage: vi.fn().mockReturnValue([]),
  setDataToLocalStorage: vi.fn(),
}));

vi.mock("@/components/ui/ToastNotification", () => ({
  showToast: vi.fn(),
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

const defaultProps = {
  onAction: vi.fn(),
  onAdd: vi.fn(),
  onCancel: vi.fn(),
};

// Helper pour render le composant dans une table
const renderTableRowCreationCooking = (props = defaultProps) => {
  return render(
    <table>
      <tbody>
        <TableRowCreationCooking {...props} />
      </tbody>
    </table>,
  );
};

describe("TableRowCreationCooking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Tests de rendu de base
  it("should render the creation form", () => {
    renderTableRowCreationCooking();

    // Vérifier la présence des inputs via data-testid
    expect(screen.getByTestId("input-name")).toBeInTheDocument();
    expect(screen.getByTestId("input-weight")).toBeInTheDocument();
    expect(screen.getByTestId("input-duration")).toBeInTheDocument();
  });

  it("should render the add button", () => {
    renderTableRowCreationCooking();

    expect(screen.getByText("actions_add")).toBeInTheDocument();
  });

  it("should render cancel button", () => {
    renderTableRowCreationCooking();

    expect(screen.getByText("actions_cancel")).toBeInTheDocument();
  });

  // Tests d'interaction avec les inputs
  it("should allow typing in name input", () => {
    renderTableRowCreationCooking();

    const nameInput = screen.getByTestId("input-name");
    fireEvent.change(nameInput, { target: { value: "Boeuf bourguignon" } });

    expect(nameInput).toHaveValue("Boeuf bourguignon");
  });

  it("should allow typing in weight input", () => {
    renderTableRowCreationCooking();

    const weightInput = screen.getByTestId("input-weight");
    fireEvent.change(weightInput, { target: { value: "2000" } });

    expect(weightInput).toHaveValue(2000);
  });

  it("should allow typing in duration input", () => {
    renderTableRowCreationCooking();

    const durationInput = screen.getByTestId("input-duration");
    fireEvent.change(durationInput, { target: { value: "120" } });

    expect(durationInput).toHaveValue(120);
  });

  // Tests de validation
  it("should have add button disabled when form is empty", () => {
    renderTableRowCreationCooking();

    const addButton = screen.getByText("actions_add");
    expect(addButton).toBeDisabled();
  });

  it("should enable add button when all fields are filled", async () => {
    renderTableRowCreationCooking();

    const nameInput = screen.getByTestId("input-name");
    const weightInput = screen.getByTestId("input-weight");
    const durationInput = screen.getByTestId("input-duration");

    fireEvent.change(nameInput, { target: { value: "Test dish" } });
    fireEvent.change(weightInput, { target: { value: "1000" } });
    fireEvent.change(durationInput, { target: { value: "60" } });

    const addButton = screen.getByText("actions_add");

    // Attendre que la validation se termine
    await waitFor(() => {
      expect(addButton).not.toBeDisabled();
    });
  });

  // Tests de soumission
  it("should call onCancel when cancel button is clicked", () => {
    renderTableRowCreationCooking();

    const cancelButton = screen.getByText("actions_cancel");
    fireEvent.click(cancelButton);

    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  // Tests d'accessibilité
  it("should have proper accessibility attributes", () => {
    renderTableRowCreationCooking();

    const nameInput = screen.getByTestId("input-name");
    const weightInput = screen.getByTestId("input-weight");
    const durationInput = screen.getByTestId("input-duration");

    expect(nameInput).toHaveAttribute("name", "name");
    expect(weightInput).toHaveAttribute("name", "weight");
    expect(durationInput).toHaveAttribute("name", "duration");
  });

  // Tests de gestion des cas d'erreur
  it("should handle form submission with valid data", async () => {
    renderTableRowCreationCooking();

    const nameInput = screen.getByTestId("input-name");
    const weightInput = screen.getByTestId("input-weight");
    const durationInput = screen.getByTestId("input-duration");

    fireEvent.change(nameInput, { target: { value: "Poulet rôti" } });
    fireEvent.change(weightInput, { target: { value: "1500" } });
    fireEvent.change(durationInput, { target: { value: "60" } });

    const addButton = screen.getByText("actions_add");

    // Attendre que le bouton soit activé
    await waitFor(() => {
      expect(addButton).not.toBeDisabled();
    });

    fireEvent.click(addButton);

    await waitFor(() => {
      expect(storage.setDataToLocalStorage).toHaveBeenCalledWith("cuissons", [
        {
          duration: 60,
          name: "Poulet rôti",
          weight: 1500,
        },
      ]);
    });
  });

  it("should handle empty localStorage gracefully", async () => {
    vi.mocked(storage.getFromLocalStorage).mockReturnValue(null);
    renderTableRowCreationCooking();

    const nameInput = screen.getByTestId("input-name");
    const weightInput = screen.getByTestId("input-weight");
    const durationInput = screen.getByTestId("input-duration");

    fireEvent.change(nameInput, { target: { value: "Test dish" } });
    fireEvent.change(weightInput, { target: { value: "1000" } });
    fireEvent.change(durationInput, { target: { value: "60" } });

    const addButton = screen.getByText("actions_add");

    // Attendre que le bouton soit activé
    await waitFor(() => {
      expect(addButton).not.toBeDisabled();
    });

    fireEvent.click(addButton);

    await waitFor(() => {
      expect(storage.setDataToLocalStorage).toHaveBeenCalled();
    });
  });
});
