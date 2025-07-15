import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "./Button";
import "@testing-library/jest-dom";
import { vi } from "vitest";

describe("Button Component", () => {
  it("renders the button with children", () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByText("Click Me")).toBeInTheDocument();
  });

  it("applies the success variant styles", () => {
    render(<Button variant="success">Success</Button>);
    const button = screen.getByText("Success");
    expect(button).toHaveClass("bg-green-600 hover:bg-green-700 text-white");
  });

  it("applies the danger variant styles", () => {
    render(<Button variant="danger">Danger</Button>);
    const button = screen.getByText("Danger");
    expect(button).toHaveClass("bg-red-600 hover:bg-red-700 text-white");
  });

  it("applies the warning variant styles", () => {
    render(<Button variant="warning">Warning</Button>);
    const button = screen.getByText("Warning");
    expect(button).toHaveClass("bg-orange-600 hover:bg-orange-700 text-white");
  });

  it("applies additional class names", () => {
    render(<Button className="extra-class">Extra Class</Button>);
    const button = screen.getByText("Extra Class");
    expect(button).toHaveClass("extra-class");
  });

  it("handles click events", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);
    fireEvent.click(screen.getByText("Click Me"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("disables the button", () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByText("Disabled");
    expect(button).toBeDisabled();
  });

  it("applies disabled styles", () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByText("Disabled");
    expect(button).toHaveClass(
      "disabled:cursor-not-allowed disabled:opacity-50",
    );
  });
});
