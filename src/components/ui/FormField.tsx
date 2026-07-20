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
  className = "my-3 px-2 min-[400px]:px-4 sm:my-8 sm:px-8",
}: FormFieldProps) => {
  const helpId = helpText ? `${htmlFor}-help` : undefined;
  const errorId = error ? `${htmlFor}-error` : undefined;

  return (
    <div className={className}>
      <label
        className="mb-1.5 block font-semibold text-slate-700 text-sm min-[400px]:mb-0 min-[400px]:inline-block min-[400px]:w-[20%] sm:text-base break-words tracking-tight"
        htmlFor={htmlFor}
      >
        {label}
        {required && (
          <span className="ml-1 text-red-500 font-bold" title="requis">
            *
          </span>
        )}
      </label>
      <div className="block min-[400px]:inline-block min-[400px]:w-[75%] min-w-0">
        {children}
        {error && (
          <p
            className="mt-1.5 text-xs text-red-600 sm:text-sm font-medium flex items-center gap-1 animate-in fade-in duration-150"
            data-testid={`${htmlFor}-error`}
            id={errorId}
            role="alert"
          >
            {error}
          </p>
        )}
        {helpText && !error && (
          <p
            className="mt-1.5 text-xs text-slate-500 sm:text-sm"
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
