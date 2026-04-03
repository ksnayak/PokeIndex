import { useEffect, useMemo, useState } from "react"

import { Command } from "cmdk"
import { motion, AnimatePresence } from "motion/react"
import { useNavigate } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import {
  MagnifyingGlass,
  House,
  Heart,
  Scales,
  UsersThree,
  GameController,
  ChartBar,
  BookBookmark,
  Lightning,
  Leaf,
  Moon,
  Sun,
  ImagesSquare,
  Globe,
} from "@phosphor-icons/react"

import { pokemonListQueryOptions } from "@/api/query-options"
import { useTheme } from "@/components/theme-provider"
import { POKEMON_TOTAL } from "@/lib/constants"
import { formatPokemonId, formatPokemonName, extractIdFromUrl } from "@/lib/formatters"
import { useSettingsStore } from "@/store/settings"

const ROUTES = [
  { to: "/",        label: "Pokédex",        icon: House },
  { to: "/favorites", label: "Favorites",    icon: Heart },
  { to: "/compare", label: "Compare",         icon: Scales },
  { to: "/team",    label: "Team Builder",    icon: UsersThree },
  { to: "/games",   label: "Games",           icon: GameController },
  { to: "/stats",   label: "Stats",           icon: ChartBar },
  { to: "/pokedex", label: "Pokédex Tracker", icon: BookBookmark },
  { to: "/movedex", label: "Move Browser",    icon: Lightning },
  { to: "/natures", label: "Nature Chart",    icon: Leaf },
  { to: "/regions", label: "Region Explorer", icon: Globe },
] as const

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [search, setSearch] = useState("")
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const { useAnimatedSprites, toggleAnimatedSprites } = useSettingsStore()
  const { data: pokemonList } = useQuery(pokemonListQueryOptions(POKEMON_TOTAL))

  useEffect(() => {
    if (!open) setSearch("")
  }, [open])

  const pokemonResults = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q || q.length < 2) return []
    const items = pokemonList?.results ?? []
    return items
      .filter((p) =>
        p.name.includes(q) ||
        formatPokemonName(p.name).toLowerCase().includes(q) ||
        extractIdFromUrl(p.url).toString() === q,
      )
      .slice(0, 8)
  }, [search, pokemonList])

  function go(to: string) {
    void navigate({ to })
    onClose()
  }

  function goToPokemon(url: string) {
    const id = extractIdFromUrl(url)
    void navigate({ to: "/pokemon/$id", params: { id: String(id) } })
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]"
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border/50 bg-card shadow-2xl"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          >
            <Command shouldFilter={false}>
              <div className="flex items-center gap-3 border-b border-border/50 px-4">
                <MagnifyingGlass className="size-4 shrink-0 text-muted-foreground" />
                <Command.Input
                  autoFocus
                  placeholder="Search Pokémon, navigate, or toggle settings…"
                  value={search}
                  onValueChange={setSearch}
                  onKeyDown={(e) => { if (e.key === "Escape") onClose() }}
                  className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="shrink-0 rounded border border-border/50 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-[380px] overflow-y-auto p-2">
                <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
                  No results
                </Command.Empty>

                {/* Pokemon results */}
                {pokemonResults.length > 0 && (
                  <Command.Group heading={<span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Pokémon</span>}>
                    {pokemonResults.map((p) => {
                      const id = extractIdFromUrl(p.url)
                      return (
                        <Command.Item
                          key={p.url}
                          onSelect={() => goToPokemon(p.url)}
                          className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-muted data-[selected=true]:bg-muted"
                        >
                          <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`}
                            alt={p.name}
                            className="size-8 object-contain"
                          />
                          <span>{formatPokemonName(p.name)}</span>
                          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                            {formatPokemonId(id)}
                          </span>
                        </Command.Item>
                      )
                    })}
                  </Command.Group>
                )}

                {/* Navigation */}
                {(!search || search.length < 2) && (
                  <Command.Group heading={<span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Navigate</span>}>
                    {ROUTES.map(({ to, label, icon: Icon }) => (
                      <Command.Item
                        key={to}
                        onSelect={() => go(to)}
                        className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-muted data-[selected=true]:bg-muted"
                      >
                        <Icon className="size-4 text-muted-foreground" />
                        {label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {/* Settings */}
                {(!search || search.length < 2) && (
                  <Command.Group heading={<span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Settings</span>}>
                    <Command.Item
                      onSelect={() => { setTheme(theme === "dark" ? "light" : "dark"); onClose() }}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-muted data-[selected=true]:bg-muted"
                    >
                      {theme === "dark" ? <Sun className="size-4 text-muted-foreground" /> : <Moon className="size-4 text-muted-foreground" />}
                      Switch to {theme === "dark" ? "Light" : "Dark"} Mode
                    </Command.Item>
                    <Command.Item
                      onSelect={() => { toggleAnimatedSprites(); onClose() }}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-muted data-[selected=true]:bg-muted"
                    >
                      <ImagesSquare className="size-4 text-muted-foreground" />
                      {useAnimatedSprites ? "Disable" : "Enable"} Animated Sprites
                    </Command.Item>
                  </Command.Group>
                )}
              </Command.List>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
