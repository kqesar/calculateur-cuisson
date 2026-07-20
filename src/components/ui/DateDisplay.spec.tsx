import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DateDisplay } from "./DateDisplay";

// Mock de dateUtils et react-i18next
vi.mock("@/lib/dateUtils", () => ({
  formatCalculationDate: vi.fn((date) => `Calculation: ${date}`),
  formatCompactDate: vi.fn((date) => `Compact: ${date}`),
  formatDetailedDate: vi.fn((date) => `Detailed: ${date}`),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "fr" },
  }),
}));

describe("DateDisplay", () => {
  const testDate = "2024-01-01T12:00:00.000Z";

  it("should render calculation format by default", () => {
    render(<DateDisplay data-testid="date-display" date={testDate} />);

    const element = screen.getByTestId("date-display");
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent(`Calculation: ${testDate}`);
  });

  it("should render detailed format when specified", () => {
    render(
      <DateDisplay
        data-testid="date-display"
        date={testDate}
        format="detailed"
      />,
    );

    const element = screen.getByTestId("date-display");
    expect(element).toHaveTextContent(`Detailed: ${testDate}`);
  });

  it("should render compact format when specified", () => {
    render(
      <DateDisplay
        data-testid="date-display"
        date={testDate}
        format="compact"
      />,
    );

    const element = screen.getByTestId("date-display");
    expect(element).toHaveTextContent(`Compact: ${testDate}`);
  });

  it("should add tooltip when showTooltip is true", () => {
    render(
      <DateDisplay
        data-testid="date-display"
        date={testDate}
        showTooltip={true}
      />,
    );

    const element = screen.getByTestId("date-display");
    expect(element).toHaveAttribute("title", `Detailed: ${testDate}`);
  });

  it("should not add tooltip for detailed format", () => {
    render(
      <DateDisplay
        data-testid="date-display"
        date={testDate}
        format="detailed"
        showTooltip={true}
      />,
    );

    const element = screen.getByTestId("date-display");
    expect(element).not.toHaveAttribute("title");
  });

  it("should apply custom className", () => {
    render(
      <DateDisplay
        className="custom-class"
        data-testid="date-display"
        date={testDate}
      />,
    );

    const element = screen.getByTestId("date-display");
    expect(element).toHaveClass("custom-class");
  });
});
