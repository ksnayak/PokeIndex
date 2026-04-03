import { Heart } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "motion/react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useFavoritesStore } from "@/store/favorites"

interface FavoriteButtonProps {
  pokemonId: number
  pokemonName: string
  size?: "sm" | "md"
  className?: string
}

export function FavoriteButton({
  pokemonId,
  pokemonName,
  size = "sm",
  className,
}: FavoriteButtonProps) {
  const isFavorite = useFavoritesStore((s) => s.isFavorite(pokemonId))
  const toggle = useFavoritesStore((s) => s.toggle)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(pokemonId)
    toast(isFavorite ? `Removed ${pokemonName}` : `Added ${pokemonName} to favorites`)
  }

  return (
    <Button
      variant="ghost"
      size={size === "sm" ? "icon" : "default"}
      onClick={handleClick}
      aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "shrink-0",
        size === "sm" ? "h-8 w-8" : "h-9",
        className,
      )}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={isFavorite ? "filled" : "empty"}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.6, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className="inline-flex"
        >
          <Heart
            weight={isFavorite ? "fill" : "regular"}
            className={cn(
              size === "sm" ? "size-4" : "size-5",
              isFavorite ? "text-red-500" : "text-muted-foreground",
            )}
          />
        </motion.span>
      </AnimatePresence>
      {size === "md" && (
        <span className="ml-1 text-sm">
          {isFavorite ? "Unfavorite" : "Favorite"}
        </span>
      )}
    </Button>
  )
}
