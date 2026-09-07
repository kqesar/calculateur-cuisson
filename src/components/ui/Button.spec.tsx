import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Button } from "./Button";
import "@testing-library/jest-dom/vitest";

describe("Button Component", () => {
  it("renders the button with children and default role", () => {
    render(<Button>Click Me</Button>);
    const button = screen.getByRole("button", { name: "Click Me" });
    expect(button).toBeInTheDocument();
    expect(button).not.toBeDisabled();
  });

  it("applies distinct styling for different variants without locking to exact CSS colors", () => {
    const { rerender } = render(<Button variant="success">Button</Button>);
    const successClass = screen.getByRole("button", {
      name: "Button",
    }).className;

    rerender(<Button variant="danger">Button</Button>);
    const dangerClass = screen.getByRole("button", {
      name: "Button",
    }).className;

    rerender(<Button variant="warning">Button</Button>);
    const warningClass = screen.getByRole("button", {
      name: "Button",
    }).className;

    expect(dangerClass).not.toEqual(successClass);
    expect(warningClass).not.toEqual(successClass);
    expect(dangerClass).not.toEqual(warningClass);
  });

  it("applies additional class names along with default styles", () => {
    render(<Button className="extra-class">Extra Class</Button>);
    const button = screen.getByRole("button", { name: "Extra Class" });
    expect(button).toHaveClass("extra-class");
  });

  it("handles click events when enabled", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click Me</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Click Me" }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("disables the button and prevents onClick handlers from firing", () => {
    const handleClick = vi.fn();
    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("supports HTML attributes like type and aria-label", () => {
    render(
      <Button aria-label="Submit form" type="submit">
        Submit
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Submit form" });
    expect(button).toHaveAttribute("type", "submit");
  });

  it("renders small size with distinct classes compared to default size", () => {
    const { rerender } = render(<Button size="medium">Button</Button>);
    const defaultClass = screen.getByRole("button", {
      name: "Button",
    }).className;

    rerender(<Button size="small">Button</Button>);
    const smallClass = screen.getByRole("button", { name: "Button" }).className;

    expect(smallClass).not.toEqual(defaultClass);
  });
});
