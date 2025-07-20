import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

interface AutocompleteSelectProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  id: string;
  required?: boolean;
  error?: string;
  className?: string;
  "data-testid"?: string;
}

export const AutocompleteSelect = ({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Rechercher...",
  id,
  required = false,
  error,
  className = "",
  "data-testid": dataTestId,
}: AutocompleteSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    return options.filter((option) =>
      option.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [options, searchTerm]);

  const handleInputChange = (inputValue: string) => {
    setSearchTerm(inputValue);
    setIsOpen(true);
    setFocusedIndex(-1);
  };

  const handleSelectOption = (option: string) => {
    onChange(option);
    setSearchTerm("");
    setIsOpen(false);
    setFocusedIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setFocusedIndex((prev) =>
            prev < filteredOptions.length - 1 ? prev + 1 : 0,
          );
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        setFocusedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1,
        );
        break;
      case "Enter":
        e.preventDefault();
        if (focusedIndex >= 0 && filteredOptions[focusedIndex]) {
          handleSelectOption(filteredOptions[focusedIndex]);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setFocusedIndex(-1);
        break;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        listRef.current &&
        !listRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const baseClasses =
    "w-full rounded-lg border bg-white px-2 py-2 text-sm transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 min-[400px]:px-3 sm:text-base";
  const errorClasses = error
    ? "border-2 border-red-500 focus:border-red-500"
    : "border-gray-300 focus:border-blue-500";

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          aria-activedescendant={
            focusedIndex >= 0 ? `${id}-option-${focusedIndex}` : undefined
          }
          aria-describedby={error ? `${id}-error` : undefined}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-invalid={!!error}
          autoComplete="off"
          className={`${baseClasses} ${errorClasses} ${className}`}
          data-testid={dataTestId}
          id={id}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={isOpen ? searchPlaceholder : placeholder}
          ref={inputRef}
          required={required}
          role="combobox"
          type="text"
          value={isOpen ? searchTerm : value}
        />
        <button
          aria-label="Toggle dropdown"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          data-testid={`${dataTestId}-toggle`}
          onClick={() => setIsOpen(!isOpen)}
          tabIndex={-1}
          type="button"
        >
          <svg
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <title>Toggle dropdown</title>
            <path
              d="M19 9l-7 7-7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <ul
          className="absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-lg border border-gray-300 bg-white shadow-xl min-[400px]:max-h-48 sm:max-h-60"
          data-testid={`${dataTestId}-list`}
          ref={listRef}
        >
          {filteredOptions.length === 0 ? (
            <li
              className="px-2 py-2 text-sm text-gray-500 min-[400px]:px-3 sm:text-base"
              data-testid={`${dataTestId}-no-results`}
            >
              Aucun résultat trouvé
            </li>
          ) : (
            filteredOptions.map((option, index) => (
              <li
                className={`cursor-pointer px-2 py-2 text-sm transition-colors hover:bg-blue-100 min-[400px]:px-3 sm:text-base ${
                  index === focusedIndex ? "bg-blue-100" : ""
                } ${value === option ? "bg-blue-50 font-medium" : ""}`}
                data-testid={`${dataTestId}-option-${index}`}
                id={`${id}-option-${index}`}
                key={option}
                onClick={() => handleSelectOption(option)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectOption(option);
                  }
                }}
              >
                {option}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};
