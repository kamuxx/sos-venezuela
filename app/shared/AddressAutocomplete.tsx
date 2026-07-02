import { useState, useEffect, useRef, useCallback } from "react";
import type { AddressSuggestion } from "./address-service";
import { searchAddressAutocomplete } from "./address-service";

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: AddressSuggestion) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  minChars?: number;
  debounceMs?: number;
  /** Código ISO de país (ej: "ve") para restringir resultados */
  countryCodes?: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function AddressAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = "Dirección, sector o ciudad",
  disabled = false,
  className = "",
  minChars = 3,
  debounceMs = 350,
  countryCodes,
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(value, debounceMs);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    // Cancel previous request
    abortRef.current?.abort();
    if (debouncedQuery.trim().length < minChars) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    searchAddressAutocomplete(debouncedQuery, controller.signal, countryCodes)
      .then((results) => {
        setSuggestions(results);
        setOpen(results.length > 0);
        setActiveIndex(-1);
      })
      .catch(() => {
        // Aborted requests are expected
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, minChars]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectSuggestion = useCallback(
    (suggestion: AddressSuggestion) => {
      onChange(suggestion.displayName);
      onSelect(suggestion);
      setOpen(false);
      setSuggestions([]);
      inputRef.current?.blur();
    },
    [onChange, onSelect]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || suggestions.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < suggestions.length) {
          selectSuggestion(suggestions[activeIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
    }
  };

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      const item = listRef.current.children[activeIndex] as HTMLElement | undefined;
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex]);

  const highlight = (text: string, query: string) => {
    if (!query.trim()) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <strong className="text-primary">{text.slice(idx, idx + query.length)}</strong>
        {text.slice(idx + query.length)}
      </>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (e.target.value.trim().length >= minChars) {
              // Will trigger via debounce
            }
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full px-3 py-2 rounded-lg border bg-surface text-on-surface placeholder:text-on-surface-variant/50 focus:outline-2 focus:outline-primary transition-colors disabled:opacity-50 ${
            loading ? "pr-9" : ""
          } ${className}`}
          autoComplete="off"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <span className="material-icons text-sm text-on-surface-variant animate-spin">
              autorenew
            </span>
          </span>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul
          ref={listRef}
          className="absolute z-50 left-0 right-0 mt-1 max-h-80 overflow-y-auto rounded-lg border border-outline/20 bg-surface-container-lowest shadow-lg"
          role="listbox"
        >
          {suggestions.map((s, i) => (
            <li
              key={`${s.lat}-${s.lng}-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              className={`px-3 py-2.5 cursor-pointer transition-colors ${
                i === activeIndex
                  ? "bg-primary/10 text-primary"
                  : "text-on-surface hover:bg-surface-container-high"
              }`}
              onMouseDown={(e) => {
                e.preventDefault();
                selectSuggestion(s);
              }}
              onMouseEnter={() => setActiveIndex(i)}
            >
              <div className="flex items-start gap-2">
                <span className="material-icons text-base mt-0.5 text-on-surface-variant shrink-0">
                  location_on
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-medium truncate">
                    {highlight(s.displayName, debouncedQuery)}
                  </p>
                  <p className="text-body-xs text-on-surface-variant truncate">
                    {[s.sector, s.city, s.state].filter(Boolean).join(" — ")}
                    {s.postcode && <span className="ml-1.5 opacity-60">C.P. {s.postcode}</span>}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
