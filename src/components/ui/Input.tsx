import { forwardRef, type InputHTMLAttributes } from "react";

/**
 * Props for the Input component.
 */
type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Boolean indicating if there is an error */
  error?: boolean;
  /** Additional class names for the input */
  className?: string;
  /** Custom data-testid for testing */
  "data-testid"?: string;
};

/**
 * Input component that renders a styled input field.
 *
 * @param {InputProps} props - The props for the Input component.
 * @returns {JSX.Element} The rendered input component.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { error, className, "data-testid": dataTestId, ...attributes }: InputProps,
    ref,
  ) => (
    <input
      data-testid={dataTestId || "input"}
      ref={ref}
      {...attributes}
      aria-invalid={error ? "true" : "false"}
      className={`my-2 w-full rounded-lg border px-3 py-2 text-sm transition duration-300 ease-in-out focus:ring-2 focus:ring-blue-500 sm:my-3 sm:text-base ${error ? "border-2 border-red-500 focus:outline-none" : "border-gray-300 focus:border-blue-500"} ${className}`}
    />
  ),
);
