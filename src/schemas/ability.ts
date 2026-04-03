import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const AbilityEffectEntrySchema = z.object({
  effect: z.string(),
  short_effect: z.string(),
  language: NamedAPIResourceSchema,
})

export type AbilityEffectEntry = z.infer<typeof AbilityEffectEntrySchema>

export const AbilityFlavorTextSchema = z.object({
  flavor_text: z.string(),
  language: NamedAPIResourceSchema,
  version_group: NamedAPIResourceSchema,
})

export type AbilityFlavorText = z.infer<typeof AbilityFlavorTextSchema>

export const AbilityPokemonSchema = z.object({
  is_hidden: z.boolean(),
  pokemon: NamedAPIResourceSchema,
})

export type AbilityPokemon = z.infer<typeof AbilityPokemonSchema>

export const AbilitySchema = z.object({
  id: z.number(),
  name: z.string(),
  is_main_series: z.boolean().default(true),
  effect_entries: z.array(AbilityEffectEntrySchema).default([]),
  flavor_text_entries: z.array(AbilityFlavorTextSchema).default([]),
  pokemon: z.array(AbilityPokemonSchema).default([]),
})

export type Ability = z.infer<typeof AbilitySchema>
