import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
  required?: boolean;
  error?: string;
  helpText?: string;
  className?: string;
}

export const FormField = ({
  label,
  htmlFor,
  children,
  required = false,
  error,
  helpText,
  className = "my-3 px-4 sm:my-8 sm:px-8",
}: FormFieldProps) => {
  const helpId = helpText ? `${htmlFor}-help` : undefined;
  const errorId = error ? `${htmlFor}-error` : undefined;

  return (
    <div className={className}>
      <label
        className="mb-1 block font-medium text-gray-700 text-sm sm:mb-0 sm:inline-block sm:w-[20%] sm:text-base"
        htmlFor={htmlFor}
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500" title="requis">
            *
          </span>
        )}
      </label>
      <div className="block sm:inline-block sm:w-[75%]">
        {children}
        {error && (
          <p
            className="mt-1 text-xs text-red-600 sm:text-sm"
            data-testid={`${htmlFor}-error`}
            id={errorId}
            role="alert"
          >
            {error}
          </p>
        )}
        {helpText && !error && (
          <p
            className="mt-1 text-xs text-gray-500 sm:text-sm"
            data-testid={`${htmlFor}-help`}
            id={helpId}
          >
            {helpText}
          </p>
        )}
      </div>
    </div>
  );
};
