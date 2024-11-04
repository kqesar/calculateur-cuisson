import {ChangeEventHandler} from "react";

type InputProps = {
  value?: string | number | undefined,
  type?: string,
  onChange?: ChangeEventHandler<HTMLInputElement>
  error?: boolean
}

export const Input = ({value, onChange, type = "text", error}: InputProps) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    className={`border rounded py-1.5 px-3 text-base my-3 ${error ? "border-red-500 border-4 focus:outline-none" : "border-gray-500"}`}
  />
)
