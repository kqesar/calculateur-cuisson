import { ButtonHTMLAttributes, ReactNode, useEffect, useState } from "react";

/**
 * Type for button variants.
 */
type ButtonVariant = "success" | "danger" | "warning";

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
};

/**
 * Button component that renders a styled button with different variants.
 *
 * @param {ButtonProps} props - The props for the Button component.
 * @returns {JSX.Element} The rendered button component.
 */
export const Button = ({
  children,
  className,
  variant,
  ...attributes
}: ButtonProps): JSX.Element => {
  const [cssVariant, setCssVariant] = useState("");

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

  return (
    <button
      {...attributes}
      className={`disabled:cursor-not-allowed disabled:opacity-50 font-bold py-2 px-4 rounded transition duration-300 ease-in-out transform hover:scale-105 ${cssVariant} ${className}`}
    >
      {children}
    </button>
  );
};
