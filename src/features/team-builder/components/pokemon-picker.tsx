import { useState, useMemo, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { X } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { usePokemonList } from "@/features/pokemon/hooks/use-pokemon-list"
import { extractIdFromUrl, formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface PokemonPickerProps {
  onSelect: (pokemonId: number) => void
  onClose: () => void
}

export function PokemonPicker({ onSelect, onClose }: PokemonPickerProps) {
  const [search, setSearch] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const { data } = usePokemonList()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const filtered = useMemo(() => {
    if (!data?.results) return []
    const query = search.toLowerCase().trim()
    if (!query) return data.results.slice(0, 50)
    return data.results
      .filter((p) => p.name.includes(query))
      .slice(0, 50)
  }, [data, search])

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm">
      <motion.div
        className="bg-card w-full max-w-md rounded-2xl border shadow-2xl"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold">Add Pokemon</h3>
          <Button variant="ghost" size="icon-xs" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>
        <div className="p-4">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search Pokemon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "w-full rounded-lg border bg-transparent px-3 py-2 text-sm",
              "placeholder:text-muted-foreground",
              "focus:outline-none focus:ring-2 focus:ring-primary/50",
            )}
          />
        </div>
        <div className="max-h-64 overflow-y-auto px-4 pb-4">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 && (
              <p className="text-muted-foreground py-4 text-center text-sm">
                No Pokemon found.
              </p>
            )}
            {filtered.map((item, index) => {
              const id = extractIdFromUrl(item.url)
              return (
                <motion.button
                  key={id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: Math.min(index * 0.02, 0.3) }}
                  onClick={() => {
                    onSelect(id)
                    onClose()
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
                    "hover:bg-muted transition-colors",
                  )}
                >
                  <img
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                    alt={item.name}
                    className="size-8 flex-shrink-0"
                    width={32}
                    height={32}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {formatPokemonName(item.name)}
                  </span>
                  <span className="ml-auto flex-shrink-0 text-muted-foreground text-xs">
                    #{String(id).padStart(4, "0")}
                  </span>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
