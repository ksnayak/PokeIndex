import { useRef, useState } from "react"
import { motion, AnimatePresence } from "motion/react"

import { usePokemonList } from "@/features/pokemon/hooks/use-pokemon-list"
import { extractIdFromUrl, formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface PokemonSearchPickerProps {
  onSelect: (id: number) => void
}

export function PokemonSearchPicker({ onSelect }: PokemonSearchPickerProps) {
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { data } = usePokemonList()

  const filtered = data?.results
    .map((item) => ({
      name: item.name,
      id: extractIdFromUrl(item.url),
    }))
    .filter((item) => {
      const lowerQuery = query.toLowerCase().trim()
      if (lowerQuery === "") return false
      return (
        item.name.includes(lowerQuery) ||
        String(item.id).includes(lowerQuery)
      )
    })
    .slice(0, 20) ?? []

  function handleSelect(id: number) {
    setQuery("")
    setIsOpen(false)
    onSelect(id)
  }

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type="text"
        placeholder="Search Pokemon by name or ID..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setIsOpen(true)
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 200)
        }}
        className={cn(
          "w-full rounded-xl border border-border bg-background px-4 py-3",
          "text-sm placeholder:text-muted-foreground",
          "focus:outline-none focus:ring-2 focus:ring-ring/50"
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
              "rounded-xl border border-border bg-background shadow-xl"
            )}
          >
            {filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleSelect(item.id)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
                    "hover:bg-muted transition-colors"
                  )}
                >
                  <img
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${item.id}.png`}
                    alt={item.name}
                    className="size-7 flex-shrink-0"
                    loading="lazy"
                  />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {formatPokemonName(item.name)}
                  </span>
                  <span className="flex-shrink-0 text-muted-foreground">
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
