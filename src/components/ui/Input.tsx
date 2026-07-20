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
    {
      error,
      className = "",
      "data-testid": dataTestId,
      ...attributes
    }: InputProps,
    ref,
  ) => (
    <input
      data-testid={dataTestId || "input"}
      ref={ref}
      {...attributes}
      aria-invalid={error ? "true" : "false"}
      className={`my-2 w-full rounded-xl border px-3.5 py-2.5 text-sm sm:text-base transition-all duration-200 ease-in-out shadow-sm focus:ring-2 sm:my-3 ${
        error
          ? "border-2 border-rose-500 focus:outline-none focus:ring-rose-500/20 focus:border-rose-500 text-rose-900 bg-rose-50/30"
          : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20 bg-white text-slate-800 placeholder:text-slate-400"
      } ${className}`}
    />
  ),
);
