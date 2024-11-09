import { ButtonHTMLAttributes, ReactNode, useEffect, useState } from "react";

/**
 * Type for button variants.
 */
type ButtonVariant = "success" | "danger" | "warning";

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
};

/**
 * Button component that renders a styled button with different variants.
 *
 * @param {ButtonProps} props - The props for the Button component.
 * @returns {JSX.Element} The rendered button component.
 */
export const Button = ({
  children,
  size,
  className,
  variant,
  ...attributes
}: ButtonProps): JSX.Element => {
  const [cssVariant, setCssVariant] = useState("");
  const [cssSize, setCssSize] = useState("");

  useEffect(() => {
    switch (variant) {
    case "success":
      setCssVariant(
        "bg-green-600 hover:bg-green-700 text-white disabled:hover:bg-green-600"
      );
      break;
    case "danger":
      setCssVariant("bg-red-600 hover:bg-red-700 text-white");
      break;
    case "warning":
      setCssVariant(
        "bg-orange-600 hover:bg-orange-700 text-white disabled:hover:bg-orange-600"
      );
      break;
    default:
      setCssVariant(
        "bg-green-600 hover:bg-green-700 text-white disabled:hover:bg-green-600"
      );
    }
  }, [variant]);

  useEffect(() => {
    switch (size) {
    case "small":
      setCssSize("py-1.5 px-3 text-sm");
      break;
    case "large":
      setCssSize("py-3 px-6 text-lg");
      break;
    default:
      setCssSize("py-2 px-4");
    }
  }, [size]);

  return (
    <button
      {...attributes}
      className={`disabled:cursor-not-allowed disabled:opacity-50 font-bold rounded transition duration-300 ease-in-out transform hover:scale-105 ${cssVariant} ${cssSize} ${className}`}
    >
      {children}
    </button>
  );
};
