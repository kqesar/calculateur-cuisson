import { render, screen } from "@testing-library/react";
import { Input } from "./Input";
import "@testing-library/jest-dom";

describe("Input Component", () => {
  it("renders the input with default type text", () => {
    render(<Input />);
    const input = screen.getByTestId("input");
    expect(input).toBeInTheDocument();
  });

  it("renders the input with specified type", () => {
    render(<Input type="password" />);
    const input = screen.getByTestId("input");
    expect(input).toHaveAttribute("type", "password");
  });

  it("applies error styles when error prop is true", () => {
    render(<Input error />);
    const input = screen.getByTestId("input");
    expect(input).toHaveClass(
      "border-2",
      "border-red-500",
      "focus:outline-none",
    );
  });

  it("applies default styles when error prop is false", () => {
    render(<Input />);
    const input = screen.getByTestId("input");
    expect(input).toHaveClass("border-gray-300", "focus:border-blue-500");
  });

  it("forwards ref to the input element", () => {
    const ref = { current: null };
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("passes additional attributes to the input element", () => {
    render(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText("Enter text");
    expect(input).toBeInTheDocument();
  });
});
