import { ArrowDown, ArrowRight } from "@phosphor-icons/react"
import { motion } from "motion/react"

import type { EvolutionNode } from "@/features/evolution/hooks/use-evolution-chain"
import { useEvolutionChain } from "@/features/evolution/hooks/use-evolution-chain"
import { formatPokemonName } from "@/lib/formatters"
import { staggerContainer, staggerItem } from "@/lib/motion-variants"

import { EvolutionNodeCard } from "./evolution-node"

interface EvolutionChainProps {
  speciesId: number | string
}

function TriggerLabel({ node }: { node: EvolutionNode }) {
  if (!node.trigger) return null

  const parts: string[] = []

  if (node.trigger === "level-up" && node.minLevel) {
    parts.push(`Lv. ${node.minLevel}`)
  } else if (node.trigger === "use-item" && node.item) {
    parts.push(formatPokemonName(node.item))
  } else if (node.trigger === "trade") {
    parts.push("Trade")
    if (node.item) {
      parts.push(`(${formatPokemonName(node.item)})`)
    }
  } else {
    parts.push(formatPokemonName(node.trigger))
  }

  return (
    <span className="text-[10px] text-muted-foreground md:text-xs">
      {parts.join(" ")}
    </span>
  )
}

function EvolutionArrow({ node }: { node: EvolutionNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <ArrowRight className="hidden size-5 text-muted-foreground md:block" />
      <ArrowDown className="size-5 text-muted-foreground md:hidden" />
      <TriggerLabel node={node} />
    </div>
  )
}

function EvolutionBranch({ node }: { node: EvolutionNode }) {
  return (
    <motion.div
      className="flex flex-col items-center gap-2 md:flex-row md:gap-3"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={staggerItem}>
        <EvolutionNodeCard id={node.id} name={node.name} />
      </motion.div>
      {node.children.length > 0 && (
        <>
          {node.children.length === 1 ? (
            <>
              <motion.div variants={staggerItem}>
                <EvolutionArrow node={node.children[0]} />
              </motion.div>
              <EvolutionBranch node={node.children[0]} />
            </>
          ) : (
            <div className="flex flex-col gap-4">
              {node.children.map((child) => (
                <motion.div
                  key={child.id}
                  className="flex flex-col items-center gap-2 md:flex-row md:gap-3"
                  variants={staggerItem}
                >
                  <EvolutionArrow node={child} />
                  <EvolutionBranch node={child} />
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </motion.div>
  )
}

export function EvolutionChain({ speciesId }: EvolutionChainProps) {
  const { data, isLoading, isError } = useEvolutionChain(speciesId)

  if (isLoading) {
    return (
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold">Evolution Chain</h2>
        <div className="flex items-center gap-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div
              key={i}
              className="size-20 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !data) return null

  const hasNoEvolutions =
    data.children.length === 0

  if (hasNoEvolutions) return null

  return (
    <div className="mt-8">
      <h2 className="mb-4 text-lg font-semibold">Evolution Chain</h2>
      <div className="flex justify-center overflow-x-auto rounded-xl border bg-card p-4">
        <EvolutionBranch node={data} />
      </div>
    </div>
  )
}
