import { useRef, useState } from "react"

import { DownloadSimple, ShareNetwork } from "@phosphor-icons/react"
import { toPng } from "html-to-image"
import { motion } from "motion/react"
import { QRCodeSVG } from "qrcode.react"

import { TypeBadge } from "@/components/shared/type-badge"
import { TYPE_GRADIENTS } from "@/lib/constants"
import { formatPokemonId, formatPokemonName, formatStatName } from "@/lib/formatters"
import { cn } from "@/lib/utils"
import type { Pokemon } from "@/schemas/pokemon"

interface PokemonShareCardProps {
  pokemon: Pokemon
}

function CardContent({ pokemon }: { pokemon: Pokemon }) {
  const primaryType = pokemon.types[0]?.type.name ?? "normal"
  const gradient = TYPE_GRADIENTS[primaryType] ?? "from-stone-400/90 to-stone-500/90"
  const artwork = pokemon.sprites.other["official-artwork"].front_default ?? pokemon.sprites.front_default

  return (
    <div
      className={cn(
        "relative flex w-72 flex-col overflow-hidden rounded-3xl bg-card text-foreground shadow-2xl",
      )}
      style={{ fontFamily: "system-ui, sans-serif" }}
    >
      {/* Header gradient */}
      <div className={cn("relative flex h-44 items-end justify-center bg-gradient-to-br", gradient)}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.2)_0%,transparent_70%)]" />
        {artwork && (
          <img
            src={artwork}
            alt={pokemon.name}
            crossOrigin="anonymous"
            className="relative z-10 mb-1 h-36 w-36 object-contain drop-shadow-2xl"
          />
        )}
      </div>

      {/* Info */}
      <div className="px-5 pt-4 pb-3">
        <p className="text-[11px] font-mono text-muted-foreground">{formatPokemonId(pokemon.id)}</p>
        <h3 className="text-xl font-bold leading-tight">{formatPokemonName(pokemon.name)}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {pokemon.types.map((t) => (
            <TypeBadge key={t.type.name} type={t.type.name} />
          ))}
        </div>

        {/* Stats */}
        <div className="mt-3 space-y-1.5">
          {pokemon.stats.map((s) => (
            <div key={s.stat.name} className="flex items-center gap-2">
              <span className="w-16 text-right text-[10px] text-muted-foreground shrink-0">
                {formatStatName(s.stat.name)}
              </span>
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("absolute inset-y-0 left-0 rounded-full bg-gradient-to-r", gradient)}
                  style={{ width: `${Math.min((s.base_stat / 255) * 100, 100)}%` }}
                />
              </div>
              <span className="w-6 text-[10px] font-semibold tabular-nums">{s.base_stat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border/30 px-5 py-3">
        <span className="text-[9px] font-semibold tracking-widest text-muted-foreground uppercase">
          PokéIndex
        </span>
        <QRCodeSVG
          value={`${window.location.origin}/pokemon/${pokemon.id}`}
          size={32}
          bgColor="transparent"
          fgColor="currentColor"
          className="text-foreground opacity-60"
        />
      </div>
    </div>
  )
}

export function PokemonShareCard({ pokemon }: PokemonShareCardProps) {
  const [open, setOpen] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleDownload = async () => {
    if (!cardRef.current) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 })
      const link = document.createElement("a")
      link.download = `${pokemon.name}-card.png`
      link.href = dataUrl
      link.click()
    } catch {
      // silently fail — image may contain cross-origin sprites
    } finally {
      setDownloading(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `${formatPokemonName(pokemon.name)} — PokéIndex`,
        url: `${window.location.origin}/pokemon/${pokemon.id}`,
      }).catch(() => {})
    } else {
      await navigator.clipboard.writeText(`${window.location.origin}/pokemon/${pokemon.id}`)
    }
  }

  return (
    <>
      <motion.button
        onClick={() => setOpen(true)}
        whileTap={{ scale: 0.95 }}
        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="Share Pokémon card"
      >
        <ShareNetwork className="size-4" />
        <span className="hidden sm:inline">Share</span>
      </motion.button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center gap-4"
          >
            <div ref={cardRef}>
              <CardContent pokemon={pokemon} />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <DownloadSimple className="size-4" />
                {downloading ? "Saving…" : "Download PNG"}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 rounded-xl bg-muted px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted/70"
              >
                <ShareNetwork className="size-4" />
                Share Link
              </button>
              <button
                onClick={() => setOpen(false)}
                className="rounded-xl bg-muted px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted/70"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  )
}
