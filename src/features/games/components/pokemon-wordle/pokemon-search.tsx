import { useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

import { usePokemonList } from "@/features/pokemon/hooks/use-pokemon-list"
import { extractIdFromUrl, formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface PokemonSearchProps {
  onSelect: (id: number) => void
  guessedIds: ReadonlySet<number>
  disabled: boolean
}

export function PokemonSearch({ onSelect, guessedIds, disabled }: PokemonSearchProps) {
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const { data } = usePokemonList()

  const filtered =
    data?.results
      .map((item) => ({
        name: item.name,
        id: extractIdFromUrl(item.url),
      }))
      .filter((item) => {
        if (guessedIds.has(item.id)) return false
        const lowerQuery = query.toLowerCase().trim()
        if (lowerQuery === "") return false
        return (
          item.name.includes(lowerQuery) || String(item.id).includes(lowerQuery)
        )
      })
      .slice(0, 8) ?? []

  function handleSelect(id: number) {
    setQuery("")
    setIsOpen(false)
    setHighlightedIndex(-1)
    onSelect(id)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) => Math.min(prev + 1, filtered.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
        handleSelect(filtered[highlightedIndex].id)
      } else if (filtered.length === 1) {
        handleSelect(filtered[0].id)
      }
    } else if (e.key === "Escape") {
      setIsOpen(false)
    }
  }

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type="text"
        placeholder="Type a Pokemon name..."
        value={query}
        disabled={disabled}
        onChange={(e) => {
          setQuery(e.target.value)
          setIsOpen(true)
          setHighlightedIndex(-1)
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 200)
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "w-full rounded-xl border border-border bg-background px-4 py-3",
          "text-sm placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-2 focus:ring-ring/50",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      />
      <AnimatePresence>
        {isOpen && filtered.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-50 mt-1 max-h-60 w-full overflow-y-auto",
              "rounded-xl border border-border bg-background shadow-xl",
            )}
          >
            {filtered.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(item.id)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-2 text-left text-sm",
                    "transition-colors",
                    index === highlightedIndex ? "bg-muted" : "hover:bg-muted",
                  )}
                >
                  <img
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${item.id}.png`}
                    alt={item.name}
                    className="size-8"
                    loading="lazy"
                  />
                  <span className="font-medium">{formatPokemonName(item.name)}</span>
                  <span className="text-muted-foreground">
                    #{String(item.id).padStart(4, "0")}
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
