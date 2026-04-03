import { useMemo } from "react"

import { useWindowVirtualizer } from "@tanstack/react-virtual"

import { SkeletonCard } from "@/components/shared/skeleton-card"
import { useColumnCount } from "@/hooks/use-column-count"
import type { PokemonListItem } from "@/schemas/pokemon"

import { PokemonCard } from "./pokemon-card"

interface PokemonGridProps {
  items: PokemonListItem[]
  isLoading?: boolean
}

export function PokemonGrid({ items, isLoading }: PokemonGridProps) {
  const columnCount = useColumnCount()

  const rows = useMemo(() => {
    const result: PokemonListItem[][] = []
    for (let i = 0; i < items.length; i += columnCount) {
      result.push(items.slice(i, i + columnCount))
    }
    return result
  }, [items, columnCount])

  const virtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => 216,
    overscan: 8,
  })

  if (isLoading) {
    return (
      <div
        className="grid gap-3 sm:gap-4"
        style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return null
  }

  const virtualItems = virtualizer.getVirtualItems()

  return (
    <div
      style={{ height: `${virtualizer.getTotalSize()}px`, position: "relative" }}
    >
      {virtualItems.map((virtualRow) => {
        const rowItems = rows[virtualRow.index]
        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <div
              className="grid gap-3 pb-3 sm:gap-4 sm:pb-4"
              style={{
                gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              }}
            >
              {rowItems.map((item) => (
                <PokemonCard key={item.url} item={item} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
