import { useState } from "react"

import { AnimatePresence, motion } from "motion/react"

import type { PokemonSprites } from "@/schemas/pokemon"
import { useSettingsStore } from "@/store/settings"
import { cn } from "@/lib/utils"

const ANIMATED_SPRITE_BASE =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated"

interface SpriteGalleryProps {
  sprites: PokemonSprites
  name: string
  typeColor?: string
  pokemonId?: number
}

interface Thumbnail {
  src: string
  label: string
}

function getThumbnails(sprites: PokemonSprites, animatedUrl?: string): readonly Thumbnail[] {
  const entries: { src: string | null; label: string }[] = [
    ...(animatedUrl ? [{ src: animatedUrl, label: "Animated" }] : []),
    { src: sprites.front_default, label: "Front" },
    { src: sprites.front_shiny, label: "Front Shiny" },
    { src: sprites.back_default, label: "Back" },
    { src: sprites.back_shiny, label: "Back Shiny" },
  ]

  return entries.filter(
    (entry): entry is Thumbnail => entry.src !== null
  )
}

export function SpriteGallery({ sprites, name, typeColor, pokemonId }: SpriteGalleryProps) {
  const useAnimatedSprites = useSettingsStore((s) => s.useAnimatedSprites)
  const [animatedFailed, setAnimatedFailed] = useState(false)

  const animatedUrl =
    useAnimatedSprites && pokemonId && pokemonId <= 649 && !animatedFailed
      ? `${ANIMATED_SPRITE_BASE}/${pokemonId}.gif`
      : undefined

  const officialArtwork = sprites.other["official-artwork"].front_default
  const defaultMain = animatedUrl ?? officialArtwork ?? sprites.front_default ?? ""

  const [mainImage, setMainImage] = useState<string>(defaultMain)
  const thumbnails = getThumbnails(sprites, animatedUrl)

  // Keep main image in sync when animated toggle changes
  const resolvedMain = mainImage === "" ? defaultMain : mainImage

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={cn(
          "relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-2xl p-4 sm:h-56 sm:w-56 md:h-72 md:w-72",
          typeColor ?? "bg-muted/50"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.15)_0%,transparent_70%)]" />
        <AnimatePresence mode="wait">
          {resolvedMain ? (
            <motion.img
              key={resolvedMain}
              src={resolvedMain}
              alt={name}
              onError={
                animatedUrl && resolvedMain === animatedUrl
                  ? () => {
                      setAnimatedFailed(true)
                      setMainImage(officialArtwork ?? sprites.front_default ?? "")
                    }
                  : undefined
              }
              className="relative h-full w-full object-contain drop-shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            />
          ) : (
            <span className="text-muted-foreground">No image</span>
          )}
        </AnimatePresence>
      </div>
      {thumbnails.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {thumbnails.map((thumb) => (
            <button
              key={thumb.label}
              onClick={() => setMainImage(thumb.src)}
              className={cn(
                "h-12 w-12 rounded-lg border-2 p-0.5 transition-all sm:h-16 sm:w-16 sm:p-1",
                resolvedMain === thumb.src
                  ? "border-primary ring-2 ring-primary/50 bg-muted"
                  : "border-transparent hover:border-muted-foreground/30 hover:ring-1 hover:ring-muted-foreground/20"
              )}
              title={thumb.label}
            >
              <img
                src={thumb.src}
                alt={thumb.label}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
