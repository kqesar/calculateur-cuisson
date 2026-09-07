import { fireEvent, render, screen } from "@testing-library/react";
import { Input } from "./Input";
import "@testing-library/jest-dom/vitest";

describe("Input Component", () => {
  it("renders the input with default type text", () => {
    render(<Input />);
    const input = screen.getByTestId("input");
    expect(input).toBeInTheDocument();
    expect((input as HTMLInputElement).type).toBe("text");
  });

  it("renders the input with specified type", () => {
    render(<Input type="password" />);
    const input = screen.getByTestId("input");
    expect(input).toHaveAttribute("type", "password");
  });

  it("applies distinct error styling and attributes when error prop is true vs false", () => {
    const { rerender } = render(<Input error={false} />);
    const defaultInput = screen.getByTestId("input");
    const defaultClass = defaultInput.className;

    rerender(<Input error={true} />);
    const errorInput = screen.getByTestId("input");
    const errorClass = errorInput.className;

    expect(errorClass).not.toEqual(defaultClass);
  });

  it("forwards ref to the input element accurately", () => {
    const ref = { current: null };
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("passes additional attributes and handles user input events", () => {
    render(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText("Enter text") as HTMLInputElement;
    expect(input).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Hello World" } });
    expect(input.value).toBe("Hello World");
  });
});
