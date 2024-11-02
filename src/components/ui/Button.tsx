import {MouseEventHandler, ReactNode, useEffect, useState} from "react";

type ButtonProps = {
  className?: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLButtonElement>
  variant?: 'success' | 'danger'
}
//bg-red-600 hover:bg-red-700 text-white
export const Button = ({children, className, onClick, variant}: ButtonProps) => {
  const [cssVariant, setCssVariant] = useState('');
  useEffect(() => {
    switch (variant) {
    case 'success':
      setCssVariant('bg-green-600 hover:bg-green-700 text-white')
      break;
    case 'danger':
      setCssVariant('bg-red-600 hover:bg-red-700 text-white')
      break;
    default:
      setCssVariant('bg-green-600 hover:bg-green-700 text-white')
    }
  }, [variant]);
  return <button onClick={onClick}
    className={`bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded ${cssVariant} ${className}`}>
    {children}
  </button>
}
