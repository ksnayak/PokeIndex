import { z } from "zod"

import { NamedAPIResourceSchema } from "./common"

export const TypeRelationsSchema = z.object({
  double_damage_from: z.array(NamedAPIResourceSchema),
  double_damage_to: z.array(NamedAPIResourceSchema),
  half_damage_from: z.array(NamedAPIResourceSchema),
  half_damage_to: z.array(NamedAPIResourceSchema),
  no_damage_from: z.array(NamedAPIResourceSchema),
  no_damage_to: z.array(NamedAPIResourceSchema),
})

export type TypeRelations = z.infer<typeof TypeRelationsSchema>

export const TypeDetailSchema = z.object({
  id: z.number(),
  name: z.string(),
  damage_relations: TypeRelationsSchema,
})

export type TypeDetail = z.infer<typeof TypeDetailSchema>

export const TypePokemonEntrySchema = z.object({
  pokemon: NamedAPIResourceSchema,
  slot: z.number(),
})

export const TypeWithPokemonSchema = z.object({
  id: z.number(),
  name: z.string(),
  pokemon: z.array(TypePokemonEntrySchema),
})

export type TypeWithPokemon = z.infer<typeof TypeWithPokemonSchema>
