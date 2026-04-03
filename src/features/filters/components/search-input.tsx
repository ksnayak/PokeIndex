import { useCallback, useRef, useState } from "react"
import { MagnifyingGlass, X } from "@phosphor-icons/react"
import { Link, useNavigate } from "@tanstack/react-router"
import { useDebouncer } from "@tanstack/react-pacer"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"
import { extractIdFromUrl, formatPokemonId, formatPokemonName } from "@/lib/formatters"

interface Suggestion {
  name: string
  url: string
}

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  suggestions: Suggestion[]
}

function getMatchingSuggestions(
  suggestions: ReadonlyArray<Suggestion>,
  query: string,
): Suggestion[] {
  if (query.length < 2) return []
  const normalized = query.toLowerCase().trim()
  return suggestions
    .filter((item) => item.name.includes(normalized))
    .slice(0, 6)
}

export function SearchInput({ value, onChange, suggestions }: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value)
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navigate = useNavigate()

  const debouncer = useDebouncer(onChange, { wait: 300 })

  const matches = getMatchingSuggestions(suggestions, localValue)

  function handleChange(nextValue: string) {
    setLocalValue(nextValue)
    setHighlightedIndex(-1)
    setIsOpen(nextValue.length >= 2)
    debouncer.maybeExecute(nextValue)
  }

  function handleClear() {
    setLocalValue("")
    setIsOpen(false)
    setHighlightedIndex(-1)
    onChange("")
  }

  const closeSuggestions = useCallback(() => {
    setIsOpen(false)
    setHighlightedIndex(-1)
  }, [])

  function handleBlur() {
    blurTimeoutRef.current = setTimeout(closeSuggestions, 150)
  }

  function handleFocus() {
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current)
    }
    if (localValue.length >= 2 && matches.length > 0) {
      setIsOpen(true)
    }
  }

  function navigateToSuggestion(suggestion: Suggestion) {
    const id = extractIdFromUrl(suggestion.url)
    closeSuggestions()
    navigate({ to: "/pokemon/$id", params: { id: String(id) } })
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || matches.length === 0) return

    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault()
        setHighlightedIndex((prev) =>
          prev < matches.length - 1 ? prev + 1 : 0,
        )
        break
      }
      case "ArrowUp": {
        e.preventDefault()
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : matches.length - 1,
        )
        break
      }
      case "Enter": {
        e.preventDefault()
        if (highlightedIndex >= 0 && highlightedIndex < matches.length) {
          navigateToSuggestion(matches[highlightedIndex])
        }
        break
      }
      case "Escape": {
        closeSuggestions()
        break
      }
    }
  }

  return (
    <div className="relative w-full sm:w-64">
      <div
        className={cn(
          "relative w-full transition-all",
          "rounded-md border",
          "focus-within:ring-2 focus-within:ring-primary/30",
        )}
      >
        <MagnifyingGlass
          className={cn(
            "text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2",
            "pointer-events-none size-4",
          )}
        />
        <input
          type="text"
          role="combobox"
          value={localValue}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onFocus={handleFocus}
          aria-label="Search Pokemon"
          aria-expanded={isOpen && matches.length > 0}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          aria-activedescendant={highlightedIndex >= 0 ? `suggestion-${matches[highlightedIndex]?.name}` : undefined}
          placeholder="Search Pok&#xe9;mon..."
          className={cn(
            "bg-background",
            "placeholder:text-muted-foreground",
            "focus-visible:outline-none",
            "h-10 w-full rounded-md py-2 pl-9 pr-9 text-sm",
          )}
        />
        {localValue && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className={cn(
              "text-muted-foreground hover:text-foreground",
              "absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-0.5 transition-colors",
            )}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && matches.length > 0 && (
          <motion.ul
            id="search-suggestions"
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "bg-card absolute left-0 right-0 top-full z-50 mt-1",
              "overflow-hidden rounded-xl border shadow-xl",
            )}
          >
            {matches.map((suggestion, index) => {
              const id = extractIdFromUrl(suggestion.url)
              return (
                <li key={suggestion.name} id={`suggestion-${suggestion.name}`} role="option" aria-selected={index === highlightedIndex}>
                  <Link
                    to="/pokemon/$id"
                    params={{ id: String(id) }}
                    onClick={closeSuggestions}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 text-sm transition-colors",
                      "hover:bg-muted",
                      index === highlightedIndex && "bg-muted",
                    )}
                  >
                    <span>{formatPokemonName(suggestion.name)}</span>
                    <span className="text-muted-foreground text-xs">
                      {formatPokemonId(id)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
