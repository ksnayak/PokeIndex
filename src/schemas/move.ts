import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const MoveEffectEntrySchema = z.object({
  effect: z.string(),
  short_effect: z.string(),
  language: NamedAPIResourceSchema,
})

export type MoveEffectEntry = z.infer<typeof MoveEffectEntrySchema>

export const MoveFlavorTextSchema = z.object({
  flavor_text: z.string(),
  language: NamedAPIResourceSchema,
  version_group: NamedAPIResourceSchema,
})

export type MoveFlavorText = z.infer<typeof MoveFlavorTextSchema>

export const MoveSchema = z.object({
  id: z.number(),
  name: z.string(),
  accuracy: z.number().nullable(),
  power: z.number().nullable(),
  pp: z.number().nullable(),
  type: NamedAPIResourceSchema,
  damage_class: NamedAPIResourceSchema,
  effect_entries: z.array(MoveEffectEntrySchema).default([]),
  flavor_text_entries: z.array(MoveFlavorTextSchema).default([]),
  learned_by_pokemon: z.array(NamedAPIResourceSchema).default([]),
})

export type Move = z.infer<typeof MoveSchema>
