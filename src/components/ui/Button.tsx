import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Type for button variants.
 */
type ButtonVariant = "success" | "danger" | "warning" | "primary" | "secondary";

/**
 * Type for button sizes.
 */
type ButtonSize = "small" | "medium" | "large";

/**
 * Props for the Button component.
 */
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Additional class names for the button */
  className?: string;
  /** The content to be displayed inside the button */
  children: ReactNode;
  /** Variant of the button to determine its styling */
  variant?: ButtonVariant;
  /** Size of the button */
  size?: ButtonSize;
  /** Custom data-testid for testing */
  "data-testid"?: string;
};

export const Button = ({
  children,
  size = "medium",
  className = "",
  variant = "success",
  "data-testid": dataTestId,
  ...attributes
}: ButtonProps) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "danger":
        return "bg-rose-600 hover:bg-rose-500 text-white shadow-sm hover:shadow-rose-500/20";
      case "warning":
        return "bg-amber-600 hover:bg-amber-500 text-white shadow-sm hover:shadow-amber-500/20";
      case "primary":
        return "bg-blue-600 hover:bg-blue-500 text-white shadow-sm hover:shadow-blue-500/20";
      case "secondary":
        return "bg-slate-200 hover:bg-slate-300 text-slate-800";
      default:
        return "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm hover:shadow-emerald-500/20";
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return "py-1.5 px-3 text-xs sm:text-sm rounded-lg";
      case "large":
        return "py-3 px-6 text-base sm:text-lg rounded-xl";
      default:
        return "py-2 px-4 text-sm sm:text-base rounded-xl";
    }
  };

  return (
    <button
      {...attributes}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 ease-in-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${getVariantClasses()} ${getSizeClasses()} ${className}`}
      data-testid={dataTestId || "button"}
    >
      {children}
    </button>
  );
};
