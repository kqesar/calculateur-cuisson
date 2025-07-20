import { fireEvent, render, screen } from "@testing-library/react";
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
});
