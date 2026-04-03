import { useQuery } from "@tanstack/react-query"
import { Plus, X } from "@phosphor-icons/react"
import { motion } from "motion/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { TypeBadge } from "@/components/shared/type-badge"
import { Button } from "@/components/ui/button"
import { formatPokemonName, formatPokemonId } from "@/lib/formatters"
import { cn } from "@/lib/utils"

interface FilledSlotProps {
  pokemonId: number
  onRemove: () => void
}

interface EmptySlotProps {
  onAddClick: () => void
}

type TeamSlotProps =
  | ({ filled: true } & FilledSlotProps)
  | ({ filled: false } & EmptySlotProps)

function FilledSlot({ pokemonId, onRemove }: FilledSlotProps) {
  const { data: pokemon, isPending } = useQuery(
    pokemonDetailQueryOptions(pokemonId),
  )

  if (isPending) {
    return (
      <div className="bg-muted/50 flex h-full animate-pulse items-center justify-center rounded-xl border">
        <div className="size-16 rounded-full bg-muted" />
      </div>
    )
  }

  if (!pokemon) return null

  const artwork = pokemon.sprites.other["official-artwork"].front_default
  const typeNames = pokemon.types.map((t) => t.type.name)

  return (
    <motion.div
      className="bg-card group relative flex flex-col items-center gap-1 rounded-xl border p-3"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <Button
        variant="destructive"
        size="icon-xs"
        className="absolute -right-1 -top-1 opacity-0 transition-opacity group-hover:opacity-100"
        onClick={onRemove}
        aria-label={`Remove ${formatPokemonName(pokemon.name)}`}
      >
        <X size={12} />
      </Button>
      {artwork && (
        <img
          src={artwork}
          alt={pokemon.name}
          className="size-16 object-contain"
          width={64}
          height={64}
        />
      )}
      <p className="text-muted-foreground text-[10px]">
        {formatPokemonId(pokemonId)}
      </p>
      <p className="text-center text-xs font-semibold leading-tight">
        {formatPokemonName(pokemon.name)}
      </p>
      <div className="flex gap-0.5">
        {typeNames.map((type) => (
          <TypeBadge key={type} type={type} size="sm" />
        ))}
      </div>
    </motion.div>
  )
}

function EmptySlot({ onAddClick }: EmptySlotProps) {
  return (
    <motion.button
      onClick={onAddClick}
      className={cn(
        "group flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed",
        "border-muted-foreground/20 text-muted-foreground/40 transition-all duration-200",
        "hover:border-primary/50 hover:bg-primary/5 hover:text-primary/70",
        "aspect-[3/4] w-full",
      )}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
    >
      <Plus
        size={20}
        strokeWidth={1.5}
        className="transition-transform duration-200 group-hover:scale-110"
      />
      <span className="text-[10px] font-semibold uppercase tracking-widest">
        Add
      </span>
    </motion.button>
  )
}

export function TeamSlot(props: TeamSlotProps) {
  if (props.filled) {
    return <FilledSlot pokemonId={props.pokemonId} onRemove={props.onRemove} />
  }
  return <EmptySlot onAddClick={props.onAddClick} />
}
