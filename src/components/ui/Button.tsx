import {MouseEventHandler, ReactNode, useEffect, useState} from "react";

type ButtonProps = {
  className?: string
  disabled?: boolean
  children: ReactNode
  onClick?: MouseEventHandler<HTMLButtonElement>
  variant?: 'success' | 'danger' | 'warning'
}

export const Button = ({children, className, onClick, variant, disabled}: ButtonProps) => {
  const [cssVariant, setCssVariant] = useState('');
  useEffect(() => {
    switch (variant) {
    case 'success':
      setCssVariant('bg-green-600 hover:bg-green-700 text-white disabled:hover:bg-green-600')
      break;
    case 'danger':
      setCssVariant('bg-red-600 hover:bg-red-700 text-white')
      break;
    case "warning":
      setCssVariant("bg-orange-600 hover:bg-orange-700 text-white disabled:hover:bg-orange-600");
      break;
    default:
      setCssVariant('bg-green-600 hover:bg-green-700 text-white disabled:hover:bg-green-600')
    }
  }, [variant]);
  return <button onClick={onClick}
    disabled={disabled}
    className={`disabled:cursor-not-allowed disabled:opacity-50 font-bold py-2 px-4 rounded ${cssVariant} ${className}`}>
    {children}
  </button>
}
