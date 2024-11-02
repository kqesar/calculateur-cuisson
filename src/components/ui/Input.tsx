import {ChangeEventHandler} from "react";

type InputProps = {
  value?: string | number | undefined,
  type?: string,
  onChange?: ChangeEventHandler<HTMLInputElement>
}

export const Input = ({value, onChange, type = "text"}: InputProps) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    className="border border-gray-500 rounded py-1.5 px-3 text-base my-3"
  />
)
