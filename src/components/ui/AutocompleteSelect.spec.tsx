import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AutocompleteSelect } from "./AutocompleteSelect";

const defaultProps = {
  "data-testid": "autocomplete-select",
  id: "cooking-type",
  onChange: vi.fn(),
  options: ["Poulet", "Bœuf", "Porc", "Agneau", "Poisson"],
  placeholder: "Sélectionner un type",
  value: "",
};

describe("AutocompleteSelect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render with basic props", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("placeholder", "Sélectionner un type");
    expect(input).toHaveAttribute("id", "cooking-type");
  });

  it("should show toggle button", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const toggleButton = screen.getByTestId("autocomplete-select-toggle");
    expect(toggleButton).toBeInTheDocument();
    expect(toggleButton).toHaveAttribute("aria-label", "Toggle dropdown");
  });

  it("should open dropdown when input is focused", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    const list = screen.getByTestId("autocomplete-select-list");
    expect(list).toBeInTheDocument();
  });

  it("should open dropdown when toggle button is clicked", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const toggleButton = screen.getByTestId("autocomplete-select-toggle");
    fireEvent.click(toggleButton);

    const list = screen.getByTestId("autocomplete-select-list");
    expect(list).toBeInTheDocument();
  });

  it("should close dropdown when toggle button is clicked again", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const toggleButton = screen.getByTestId("autocomplete-select-toggle");

    // Open dropdown
    fireEvent.click(toggleButton);
    expect(screen.getByTestId("autocomplete-select-list")).toBeInTheDocument();

    // Close dropdown
    fireEvent.click(toggleButton);
    expect(
      screen.queryByTestId("autocomplete-select-list"),
    ).not.toBeInTheDocument();
  });

  it("should display all options when opened", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    expect(
      screen.getByTestId("autocomplete-select-option-0"),
    ).toHaveTextContent("Poulet");
    expect(
      screen.getByTestId("autocomplete-select-option-1"),
    ).toHaveTextContent("Bœuf");
    expect(
      screen.getByTestId("autocomplete-select-option-2"),
    ).toHaveTextContent("Porc");
    expect(
      screen.getByTestId("autocomplete-select-option-3"),
    ).toHaveTextContent("Agneau");
    expect(
      screen.getByTestId("autocomplete-select-option-4"),
    ).toHaveTextContent("Poisson");
  });

  it("should filter options based on search term", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Pou" } });

    expect(
      screen.getByTestId("autocomplete-select-option-0"),
    ).toHaveTextContent("Poulet");
    expect(
      screen.queryByTestId("autocomplete-select-option-1"),
    ).not.toBeInTheDocument();
  });

  it("should show no results message when no options match", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "xyz" } });

    expect(
      screen.getByTestId("autocomplete-select-no-results"),
    ).toHaveTextContent("Aucun résultat trouvé");
  });

  it("should call onChange when option is clicked", () => {
    const mockOnChange = vi.fn();
    render(<AutocompleteSelect {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    const option = screen.getByTestId("autocomplete-select-option-0");
    fireEvent.click(option);

    expect(mockOnChange).toHaveBeenCalledWith("Poulet");
  });

  it("should close dropdown after selecting an option", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    const option = screen.getByTestId("autocomplete-select-option-0");
    fireEvent.click(option);

    expect(
      screen.queryByTestId("autocomplete-select-list"),
    ).not.toBeInTheDocument();
  });

  it("should handle keyboard navigation with arrow keys", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    // Arrow down should focus first option
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-0",
    );

    // Arrow down again should focus second option
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-1",
    );

    // Arrow up should go back to first option
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-0",
    );
  });

  it("should wrap around when navigating with arrows", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    // Arrow down from last option should wrap to first
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Index 0
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Index 1
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Index 2
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Index 3
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Index 4
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Should wrap to 0

    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-0",
    );

    // Arrow up from first option should wrap to last
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-4",
    );
  });

  it("should select option with Enter key", () => {
    const mockOnChange = vi.fn();
    render(<AutocompleteSelect {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Focus first option
    fireEvent.keyDown(input, { key: "Enter" });

    expect(mockOnChange).toHaveBeenCalledWith("Poulet");
  });

  it("should close dropdown with Escape key", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    expect(screen.getByTestId("autocomplete-select-list")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Escape" });
    expect(
      screen.queryByTestId("autocomplete-select-list"),
    ).not.toBeInTheDocument();
  });

  it("should open dropdown with ArrowDown when closed", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.keyDown(input, { key: "ArrowDown" });

    expect(screen.getByTestId("autocomplete-select-list")).toBeInTheDocument();
  });

  it("should handle option selection with Enter and Space keys", () => {
    const mockOnChange = vi.fn();
    render(<AutocompleteSelect {...defaultProps} onChange={mockOnChange} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    const option = screen.getByTestId("autocomplete-select-option-0");

    // Test Enter key on option
    fireEvent.keyDown(option, { key: "Enter" });
    expect(mockOnChange).toHaveBeenCalledWith("Poulet");

    mockOnChange.mockClear();

    // Re-open dropdown after previous selection closed it
    fireEvent.focus(input);
    const optionAgain = screen.getByTestId("autocomplete-select-option-0");

    // Test Space key on option
    fireEvent.keyDown(optionAgain, { key: " " });
    expect(mockOnChange).toHaveBeenCalledWith("Poulet");
  });

  it("should close dropdown when clicking outside", async () => {
    render(
      <div>
        <AutocompleteSelect {...defaultProps} />
        <div data-testid="outside-element">Outside</div>
      </div>,
    );

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    expect(screen.getByTestId("autocomplete-select-list")).toBeInTheDocument();

    const outsideElement = screen.getByTestId("outside-element");
    await act(async () => {
      fireEvent.mouseDown(outsideElement);
    });

    expect(
      screen.queryByTestId("autocomplete-select-list"),
    ).not.toBeInTheDocument();
  });

  it("should display current value in input when closed", () => {
    render(<AutocompleteSelect {...defaultProps} value="Poulet" />);

    const input = screen.getByTestId("autocomplete-select") as HTMLInputElement;
    expect(input.value).toBe("Poulet");
  });

  it("should change placeholder when focused", () => {
    render(
      <AutocompleteSelect
        {...defaultProps}
        searchPlaceholder="Rechercher un type..."
      />,
    );

    const input = screen.getByTestId("autocomplete-select") as HTMLInputElement;
    expect(input.placeholder).toBe("Sélectionner un type");

    fireEvent.focus(input);
    expect(input.placeholder).toBe("Rechercher un type...");
  });

  it("should use default search placeholder when not provided", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select") as HTMLInputElement;
    fireEvent.focus(input);
    expect(input.placeholder).toBe("Rechercher...");
  });

  it("should handle required attribute", () => {
    render(<AutocompleteSelect {...defaultProps} required />);

    const input = screen.getByTestId("autocomplete-select");
    expect(input).toHaveAttribute("required");
  });

  it("should handle error state", () => {
    render(
      <AutocompleteSelect {...defaultProps} error="Cette valeur est requise" />,
    );

    const input = screen.getByTestId("autocomplete-select");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "cooking-type-error");
  });

  it("should apply custom className", () => {
    render(<AutocompleteSelect {...defaultProps} className="custom-class" />);

    const input = screen.getByTestId("autocomplete-select");
    expect(input).toHaveClass("custom-class");
  });

  it("should highlight selected value in options", () => {
    render(<AutocompleteSelect {...defaultProps} value="Poulet" />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    const selectedOption = screen.getByTestId("autocomplete-select-option-0");
    expect(selectedOption).toHaveAttribute("aria-selected", "true");
  });

  it("should handle empty options array", () => {
    render(<AutocompleteSelect {...defaultProps} options={[]} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    expect(
      screen.getByTestId("autocomplete-select-no-results"),
    ).toHaveTextContent("Aucun résultat trouvé");
  });

  it("should clear search term when option is selected", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select") as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Pou" } });

    expect(input.value).toBe("Pou");

    const option = screen.getByTestId("autocomplete-select-option-0");
    fireEvent.click(option);

    // When dropdown is closed, should show the selected value, not the search term
    expect(input.value).toBe("");
  });

  it("should reset focused index when search term changes", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowDown" }); // Focus first option

    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-0",
    );

    // Change search term should reset focus
    fireEvent.change(input, { target: { value: "B" } });

    // No option should be focused now
    expect(input).not.toHaveAttribute("aria-activedescendant");
  });

  it("should handle case-insensitive filtering", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "POULET" } });

    expect(
      screen.getByTestId("autocomplete-select-option-0"),
    ).toHaveTextContent("Poulet");
  });

  it("should update aria-activedescendant when navigating", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    fireEvent.focus(input);

    // Initially no active descendant
    expect(input).not.toHaveAttribute("aria-activedescendant");

    // Navigate to first option
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-0",
    );

    // Navigate to second option
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "cooking-type-option-1",
    );
  });

  it("should rotate arrow icon when dropdown is open", () => {
    render(<AutocompleteSelect {...defaultProps} />);

    const input = screen.getByTestId("autocomplete-select");
    const toggleButton = screen.getByTestId("autocomplete-select-toggle");
    const svg = toggleButton.querySelector("svg");

    // Initially closed
    expect(input).toHaveAttribute("aria-expanded", "false");
    const closedClass = svg?.getAttribute("class");

    // Open dropdown
    fireEvent.focus(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    const openClass = svg?.getAttribute("class");
    expect(openClass).not.toEqual(closedClass);

    // Close dropdown
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});
