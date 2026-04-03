import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const EvolutionDetailSchema = z.object({
  min_level: z.number().nullable(),
  trigger: NamedAPIResourceSchema,
  item: NamedAPIResourceSchema.nullable(),
})

export type EvolutionDetail = z.infer<typeof EvolutionDetailSchema>

type ChainLink = {
  species: { name: string; url: string }
  evolution_details: EvolutionDetail[]
  evolves_to: ChainLink[]
}

export const ChainLinkSchema: z.ZodType<ChainLink> = z.lazy(() =>
  z.object({
    species: NamedAPIResourceSchema,
    evolution_details: z.array(EvolutionDetailSchema),
    evolves_to: z.array(ChainLinkSchema),
  }),
)

export type { ChainLink }

export const EvolutionChainSchema = z.object({
  id: z.number(),
  chain: ChainLinkSchema,
})

export type EvolutionChain = z.infer<typeof EvolutionChainSchema>
