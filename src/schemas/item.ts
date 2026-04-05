import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

const ItemEffectEntrySchema = z.object({
  effect: z.string(),
  short_effect: z.string(),
  language: NamedAPIResourceSchema,
})

const ItemFlavorTextSchema = z.object({
  text: z.string(),
  version_group: NamedAPIResourceSchema,
  language: NamedAPIResourceSchema,
})

export const ItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  cost: z.number(),
  fling_power: z.number().nullable().optional().default(null),
  category: NamedAPIResourceSchema,
  effect_entries: z.array(ItemEffectEntrySchema).default([]),
  flavor_text_entries: z.array(ItemFlavorTextSchema).default([]),
  sprites: z.object({
    default: z.string().nullable(),
  }),
  attributes: z.array(NamedAPIResourceSchema).default([]),
})

export type Item = z.infer<typeof ItemSchema>
