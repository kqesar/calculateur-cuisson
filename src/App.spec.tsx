import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";

// Mock CalculatorView to avoid complex dependencies
vi.mock("./pages/CalculatorView", () => ({
  CalculatorView: () => (
    <div data-testid="calculator-view">Calculator View</div>
  ),
}));

describe("App", () => {
  it("should render app header", () => {
    render(<App />);

    expect(screen.getByText("Calculateur cuisine")).toBeInTheDocument();
  });

  it("should render CalculatorView component", () => {
    render(<App />);

    expect(screen.getByTestId("calculator-view")).toBeInTheDocument();
  });
});
