import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./FormField";

const defaultProps = {
  children: <input id="test-field" type="text" />,
  htmlFor: "test-field",
  label: "Test Label",
};

describe("FormField", () => {
  it("should render with basic props", () => {
    render(<FormField {...defaultProps} />);

    const label = screen.getByText("Test Label");
    expect(label).toBeInTheDocument();
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("for", "test-field");
  });

  it("should render children", () => {
    render(<FormField {...defaultProps} />);

    const input = screen.getByRole("textbox");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("id", "test-field");
  });

  it("should show required asterisk when required is true", () => {
    render(<FormField {...defaultProps} required />);

    const asterisk = screen.getByText("*");
    expect(asterisk).toBeInTheDocument();
    expect(asterisk).toHaveAttribute("title", "requis");
    expect(asterisk).toHaveClass("text-red-500");
  });

  it("should not show required asterisk when required is false", () => {
    render(<FormField {...defaultProps} required={false} />);

    const asterisk = screen.queryByText("*");
    expect(asterisk).not.toBeInTheDocument();
  });

  it("should display error message when error prop is provided", () => {
    render(<FormField {...defaultProps} error="This field is required" />);

    const errorMessage = screen.getByTestId("test-field-error");
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent("This field is required");
    expect(errorMessage).toHaveAttribute("role", "alert");
    expect(errorMessage).toHaveAttribute("id", "test-field-error");
    expect(errorMessage).toHaveClass("text-red-600");
  });

  it("should display help text when helpText prop is provided", () => {
    render(
      <FormField {...defaultProps} helpText="This is helpful information" />,
    );

    const helpText = screen.getByTestId("test-field-help");
    expect(helpText).toBeInTheDocument();
    expect(helpText).toHaveTextContent("This is helpful information");
    expect(helpText).toHaveAttribute("id", "test-field-help");
    expect(helpText).toHaveClass("text-gray-500");
  });

  it("should not display help text when error is present", () => {
    render(
      <FormField
        {...defaultProps}
        error="This field is required"
        helpText="This is helpful information"
      />,
    );

    const errorMessage = screen.getByTestId("test-field-error");
    expect(errorMessage).toBeInTheDocument();

    const helpText = screen.queryByTestId("test-field-help");
    expect(helpText).not.toBeInTheDocument();
  });

  it("should apply custom className", () => {
    const { container } = render(
      <FormField {...defaultProps} className="custom-form-field" />,
    );

    const formField = container.firstChild as HTMLElement;
    expect(formField).toHaveClass("custom-form-field");
  });

  it("should apply default className when none provided", () => {
    const { container } = render(<FormField {...defaultProps} />);

    const formField = container.firstChild as HTMLElement;
    expect(formField).toHaveClass(
      "my-3",
      "px-2",
      "min-[400px]:px-4",
      "sm:my-8",
      "sm:px-8",
    );
  });

  it("should have proper responsive label styling", () => {
    render(<FormField {...defaultProps} />);

    const label = screen.getByText("Test Label");
    expect(label).toHaveClass(
      "mb-1",
      "block",
      "font-medium",
      "text-gray-700",
      "text-sm",
      "min-[400px]:mb-0",
      "min-[400px]:inline-block",
      "min-[400px]:w-[20%]",
      "sm:text-base",
      "break-words",
    );
  });

  it("should have proper responsive content wrapper styling", () => {
    const { container } = render(<FormField {...defaultProps} />);

    // Get the second div (the wrapper inside the first div)
    const outerDiv = container.firstChild as HTMLElement;
    const wrapper = outerDiv.children[1] as HTMLElement;
    expect(wrapper).toHaveClass(
      "block",
      "min-[400px]:inline-block",
      "min-[400px]:w-[75%]",
      "min-w-0",
    );
  });

  it("should handle complex children elements", () => {
    const complexChildren = (
      <div>
        <input id="test-field" type="text" />
        <button type="button">Additional Button</button>
      </div>
    );

    render(<FormField {...defaultProps}>{complexChildren}</FormField>);

    const input = screen.getByRole("textbox");
    const button = screen.getByRole("button");
    expect(input).toBeInTheDocument();
    expect(button).toBeInTheDocument();
  });

  it("should work with required and error together", () => {
    render(
      <FormField
        {...defaultProps}
        error="This required field is empty"
        required
      />,
    );

    const asterisk = screen.getByText("*");
    const errorMessage = screen.getByTestId("test-field-error");

    expect(asterisk).toBeInTheDocument();
    expect(errorMessage).toBeInTheDocument();
  });

  it("should work with required and helpText together", () => {
    render(
      <FormField
        {...defaultProps}
        helpText="This field is required"
        required
      />,
    );

    const asterisk = screen.getByText("*");
    const helpText = screen.getByTestId("test-field-help");

    expect(asterisk).toBeInTheDocument();
    expect(helpText).toBeInTheDocument();
  });

  it("should generate correct ids for error and help elements", () => {
    render(
      <FormField
        {...defaultProps}
        error="Error message"
        helpText="Help message"
        htmlFor="my-custom-field"
      />,
    );

    // Error should be present, help should not (error takes precedence)
    const errorElement = screen.getByTestId("my-custom-field-error");
    expect(errorElement).toHaveAttribute("id", "my-custom-field-error");

    const helpElement = screen.queryByTestId("my-custom-field-help");
    expect(helpElement).not.toBeInTheDocument();
  });

  it("should have responsive text sizes for error and help text", () => {
    render(<FormField {...defaultProps} error="Error message" />);

    const errorMessage = screen.getByTestId("test-field-error");
    expect(errorMessage).toHaveClass("text-xs", "sm:text-sm");
  });

  it("should handle text content properly", () => {
    render(
      <FormField
        {...defaultProps}
        error="Actual error message"
        helpText="Help message"
      />,
    );

    // Error with actual content should create the element
    const errorMessage = screen.getByTestId("test-field-error");
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent("Actual error message");

    // Help text should not be shown when error is present
    const helpText = screen.queryByTestId("test-field-help");
    expect(helpText).not.toBeInTheDocument();
  });
});
