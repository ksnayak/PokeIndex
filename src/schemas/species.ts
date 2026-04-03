import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const FlavorTextEntrySchema = z.object({
  flavor_text: z.string(),
  language: NamedAPIResourceSchema,
})

export type FlavorTextEntry = z.infer<typeof FlavorTextEntrySchema>

export const GenusSchema = z.object({
  genus: z.string(),
  language: NamedAPIResourceSchema,
})

export type Genus = z.infer<typeof GenusSchema>

export const VarietySchema = z.object({
  is_default: z.boolean(),
  pokemon: NamedAPIResourceSchema,
})

export type Variety = z.infer<typeof VarietySchema>

export const PokemonSpeciesSchema = z.object({
  id: z.number(),
  name: z.string(),
  is_baby: z.boolean(),
  is_legendary: z.boolean(),
  is_mythical: z.boolean(),
  evolution_chain: z.object({ url: z.string() }),
  flavor_text_entries: z.array(FlavorTextEntrySchema),
  genera: z.array(GenusSchema),
  varieties: z.array(VarietySchema),
})

export type PokemonSpecies = z.infer<typeof PokemonSpeciesSchema>
