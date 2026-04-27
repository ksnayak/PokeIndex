import { useCallback, useRef, useState } from "react"

import { useQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"
import { motion } from "motion/react"

import { queryClient } from "@/api/query-client"
import { pokemonDetailQueryOptions } from "@/api/query-options"
import { SkeletonCard } from "@/components/shared/skeleton-card"
import { TypeBadge } from "@/components/shared/type-badge"
import { FavoriteButton } from "@/features/favorites/components/favorite-button"
import { TYPE_COLORS } from "@/lib/constants"
import { extractIdFromUrl, formatPokemonId, formatPokemonName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import type { PokemonListItem } from "@/schemas/pokemon"
import { useSettingsStore } from "@/store/settings"

const ANIMATED_SPRITE_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated"

function getAnimatedSpriteUrl(id: number): string | null {
  if (id > 649) return null
  return `${ANIMATED_SPRITE_BASE}/${id}.gif`
}

interface PokemonCardProps {
  item: PokemonListItem
}

export function PokemonCard({ item }: PokemonCardProps) {
  const id = extractIdFromUrl(item.url)
  const { data: pokemon, isPending } = useQuery(pokemonDetailQueryOptions(id))
  const useAnimatedSprites = useSettingsStore((s) => s.useAnimatedSprites)
  const [animatedFailed, setAnimatedFailed] = useState(false)

  if (isPending) return <SkeletonCard />
  if (!pokemon) return null

  const staticArtwork =
    pokemon.sprites.other["official-artwork"].front_default ??
    pokemon.sprites.front_default

  const animatedUrl = useAnimatedSprites && !animatedFailed
    ? getAnimatedSpriteUrl(id)
    : null

  const artwork = animatedUrl ?? staticArtwork

  const typeNames = pokemon.types.map((t) => t.type.name)
  const primaryType = typeNames[0] ?? "normal"
  const typeBgClass = TYPE_COLORS[primaryType] ?? "bg-gray-400"

  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current
    if (!card) return
    const rect = card.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`
  }, [])

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current
    if (!card) return
    card.style.transform = ""
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transition: "transform 0.1s ease-out" }}
    >
      <Link
        to="/pokemon/$id"
        params={{ id: String(id) }}
        aria-label={`View ${formatPokemonName(pokemon.name)}`}
        onMouseEnter={() =>
          queryClient.prefetchQuery(pokemonDetailQueryOptions(id))
        }
        className={cn(
          "group relative block overflow-hidden rounded-2xl border border-border/50 p-3 sm:p-4",
          "bg-card/80 backdrop-blur-sm",
          "shadow-sm transition-all duration-300",
          "hover:shadow-xl hover:shadow-primary/5 hover:border-primary/50",
          "glow-hover hover:[box-shadow:0_0_20px_-5px_var(--type-glow)]",
        )}
        style={{
          "--type-glow": `var(--color-${primaryType}, hsl(var(--primary)))`,
        } as React.CSSProperties}
      >
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-1 opacity-60",
            typeBgClass,
          )}
        />
        <div className="absolute right-2 top-2 z-10">
          <FavoriteButton pokemonId={id} pokemonName={pokemon.name} />
        </div>
        <div className="mx-auto flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          {artwork ? (
            <img
              src={artwork}
              alt={pokemon.name}
              loading="eager"
              onError={animatedUrl ? () => setAnimatedFailed(true) : undefined}
              className="h-24 w-24 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1 sm:h-28 sm:w-28"
              width={112}
              height={112}
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-2xl font-bold text-muted-foreground sm:h-20 sm:w-20">
              ?
            </div>
          )}
        </div>
        <p className="text-muted-foreground mt-2 text-center text-[10px] tabular-nums">
          {formatPokemonId(id)}
        </p>
        <p className="text-center text-sm font-semibold leading-tight">
          {formatPokemonName(pokemon.name)}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-1">
          {typeNames.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
      </Link>
    </motion.div>
  )
}
