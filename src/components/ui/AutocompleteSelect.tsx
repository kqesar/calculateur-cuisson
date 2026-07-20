import { ChevronDown } from "lucide-react";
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
  const listRef = useRef<HTMLDivElement | null>(null);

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
    "w-full rounded-xl border px-3.5 py-2.5 text-sm transition-all duration-200 ease-in-out shadow-sm focus:outline-none focus:ring-2 sm:text-base pr-10";
  const errorClasses = error
    ? "border-2 border-red-500 focus:border-red-500 focus:ring-red-500/20 bg-rose-50/30 text-rose-900"
    : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20 bg-white text-slate-800 placeholder:text-slate-400";

  return (
    <div className="relative w-full">
      <div className="relative">
        <input
          aria-activedescendant={
            focusedIndex >= 0 ? `${id}-option-${focusedIndex}` : undefined
          }
          aria-autocomplete="list"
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
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg"
          data-testid={`${dataTestId}-toggle`}
          onClick={() => setIsOpen(!isOpen)}
          tabIndex={-1}
          type="button"
        >
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {isOpen && (
        <div
          className="absolute z-50 mt-1.5 max-h-48 w-full overflow-auto rounded-xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-xl sm:max-h-60 divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-150"
          data-testid={`${dataTestId}-list`}
          ref={listRef}
          role="listbox"
        >
          {filteredOptions.length === 0 ? (
            <div
              className="px-3.5 py-3 text-sm text-slate-500 italic sm:text-base"
              data-testid={`${dataTestId}-no-results`}
            >
              Aucun résultat trouvé
            </div>
          ) : (
            filteredOptions.map((option, index) => (
              <div
                aria-selected={value === option}
                className={`cursor-pointer px-3.5 py-2.5 text-sm transition-colors hover:bg-blue-100 sm:text-base flex items-center justify-between ${
                  index === focusedIndex ? "bg-blue-100" : ""
                } ${value === option ? "bg-blue-50 font-medium text-blue-700" : "text-slate-700"}`}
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
                role="option"
                tabIndex={-1}
              >
                <span>{option}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
