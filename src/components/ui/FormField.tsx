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
  className = "my-8 px-8",
}: FormFieldProps) => {
  const helpId = helpText ? `${htmlFor}-help` : undefined;
  const errorId = error ? `${htmlFor}-error` : undefined;

  return (
    <div className={className}>
      <label
        className="mb-2 block font-medium text-gray-700 sm:mb-0 sm:inline-block sm:w-[20%]"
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
            className="mt-1 text-sm text-red-600"
            data-testid={`${htmlFor}-error`}
            id={errorId}
            role="alert"
          >
            {error}
          </p>
        )}
        {helpText && !error && (
          <p
            className="mt-1 text-sm text-gray-500"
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
