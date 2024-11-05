import { ChangeEventHandler } from "react";

/**
 * Props for the Input component.
 */
type InputProps = {
  /** The value of the input, can be a string, number, or undefined */
  value?: string | number | undefined;
  /** The type of the input, defaults to "text" */
  type?: string;
  /** Change event handler for the input */
  onChange?: ChangeEventHandler<HTMLInputElement>;
  /** Boolean indicating if there is an error */
  error?: boolean;
};

/**
 * Input component that renders a styled input field.
 *
 * @param {InputProps} props - The props for the Input component.
 * @returns {JSX.Element} The rendered input component.
 */
export const Input = ({ value, onChange, type = "text", error }: InputProps): JSX.Element => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    className={`border rounded py-1.5 px-3 text-base my-3 transition duration-300 ease-in-out focus:ring-2 focus:ring-blue-500 ${error ? "border-red-500 border-4 focus:outline-none" : "border-gray-500"}`}
  />
);
